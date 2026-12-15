import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import gRPC from "@nsnanocat/grpc";
import { MainListReply } from "@biliverse/protobuf/bilibili/main/community/reply/v1/reply.js";

const dir = new URL("../dist/", import.meta.url);
const moduleText = await readFile(new URL("BiliBili.ADBlock.memory.sgmodule", dir), "utf8");
const rules = moduleText.split("\n").filter(line => line.includes("type=http-response,"));

/**
 * 使用实际订阅规则在隔离环境中执行响应脚本。
 * Run the response bundle selected by the actual subscription in an isolated context.
 * @param {string} url 请求地址 / Request URL.
 * @param {string|Uint8Array} body 响应内容 / Response body.
 * @param {...(string|null)} refills 按顺序提供补位响应，空值模拟失败 / Ordered refill payloads or null for failure.
 * @returns {Promise<object>} Surge 返回值 / Surge result.
 */
async function run(url, body, ...refills) {
	const matches = rules.filter(line => new RegExp(line.match(/pattern=([^,]+)/)[1]).test(url));
	assert.equal(matches.length, 1, url);
	const file = matches[0].match(/dist\/(memory-\w+\.js)/)[1];
	const source = await readFile(new URL(file, dir), "utf8");
	const errors = [];
	const calls = [];
	let active = 0, peak = 0;
	let writes = 0;
	const result = await new Promise(resolve => {
		vm.runInNewContext(source, {
			URL, TextEncoder, TextDecoder, Uint8Array, ArrayBuffer,
			console: { log() {}, info() {}, warn() {}, debug() {}, error(...args) { errors.push(args.join(" ")); } },
			$environment: { "surge-version": "mock" }, $script: { startTime: 0 }, $argument: {},
			$request: { url, headers: { "User-Agent": "bili-blue/1" } },
			$response: { headers: { "Content-Type": typeof body === "string" ? "application/json" : "application/grpc" }, body },
			$persistentStore: { read: () => null, write: () => { writes++; return true; } },
			$httpClient: { get(options, callback) {
				const refill = refills[calls.length];
				calls.push(options);
				peak = Math.max(peak, ++active);
				queueMicrotask(() => {
					active--;
					if (refill == null) callback("offline");
					else callback(null, { status: 200, headers: {} }, refill);
				});
			} },
			$done: resolve,
		}, { filename: file });
	});
	assert.deepEqual(errors, []);
	assert.equal(writes, 0);
	assert.equal(calls.length, refills.length);
	assert.ok(peak <= 1);
	for (const call of calls) {
		assert.equal(call.url, url);
		assert.equal(call.timeout, 1);
	}
	return result;
}

test("memory subscription keeps production URL patterns and isolates resources", async () => {
	const main = await readFile(new URL("BiliBili.ADBlock.sgmodule", dir), "utf8");
	assert.deepEqual(moduleText.match(/pattern=[^,]+/g), main.match(/pattern=[^,]+/g));
	assert.doesNotMatch(moduleText, /Universe\/(?:main|dev)\//);
	assert.equal(rules.length, 13);
	for (const rule of rules) assert.match(rule, /max-size=(262144|524288),/);
	assert.equal(new Set(moduleText.match(/memory-\w+\.js/g)).size, 7);
});

test("up to two serial refills share eligible slots and deduplicate both pages", async () => {
	const url = "https://app.bilibili.com/x/v2/feed/index?device=phone";
	const ad = { card_type: "cm_v2", card_goto: "ad_web_s" };
	const video = param => ({ card_type: "small_cover_v9", card_goto: "av", param });
	const large = { card_type: "large_cover_v9", card_goto: "inline_av_v2", param: "88" };
	const page = items => JSON.stringify({ code: 0, data: { items, cursor: 42 } });
	const input = page([ad, video("1"), ad, large, ad]);
	const refill = page([ad, large, video("1"), { ...video("7"), goto: "vertical_av" }, { ...video("8"), is_ad: true }, video("2"), video("2"), video("3"), video("4"), video("5")]);
	const result = await run(url, input, refill);
	assert.deepEqual(JSON.parse(result.body).data, { items: ["2", "1", "3", "4"].map(video), cursor: 42 });
	const second = await run(url, input, page([video("2")]), page([video("2"), video("1"), video("3"), video("4")]));
	assert.deepEqual(JSON.parse(second.body).data.items, ["2", "1", "3", "4"].map(video));
	const duplicate = await run(url, input, page([ad, video("1")]), page([video("5")]));
	assert.deepEqual(JSON.parse(duplicate.body).data.items, [video("5"), video("1")]);
	const partial = await run(url, input, page([video("2")]), null);
	assert.deepEqual(JSON.parse(partial.body).data.items, [video("2"), video("1")]);
	for (const failed of [null, "invalid", page([video("2")]) + " ".repeat(262144)]) {
		const response = await run(url, input, failed);
		assert.deepEqual(JSON.parse(response.body).data.items, [video("1")]);
	}
	const clean = await run(url, page([large, video("1")]));
	assert.deepEqual(JSON.parse(clean.body).data.items, [video("1")]);
});

test("live cards retain their order without a refill", async () => {
	const keep = [{ card_data: { my_follow: {} } }, { card_data: { small_card_v1: { roomid: 5 } } }];
	const live = await run("https://api.live.bilibili.com/xlive/app-interface/v2/index/feed?page=1", JSON.stringify({ code: 0, data: { card_list: [{ card_data: { banner_v2: {} } }, ...keep] } }));
	assert.deepEqual(JSON.parse(live.body).data.card_list, keep);
});

test("all gRPC groups preserve status headers and disabled segments pass through untouched", async () => {
	for (const path of [
		"bilibili.community.service.dm.v1.DM/DmSegMobile", "bilibili.community.service.dm.v1.DM/DmView",
		"bilibili.app.viewunite.v1.View/View", "bilibili.app.view.v1.View/View", "bilibili.app.playerunite.v1.Player/PlayViewUnite",
		"bilibili.app.dynamic.v2.Dynamic/DynAll", "bilibili.app.playurl.v1.PlayURL/PlayView", "bilibili.pgc.gateway.player.v2.PlayURL/PlayView",
		"bilibili.app.interface.v1.Teenagers/ModeStatus", "bilibili.polymer.app.search.v1.Search/SearchAll",
		"bilibili.main.community.reply.v2.Reply/SubjectDescription", "bilibili.main.community.reply.v1.Reply/MainList",
	]) {
		const comment = path.endsWith("/MainList");
		const frame = gRPC.encode(comment ? MainListReply.toBinary(MainListReply.create({ cm: {} })) : new Uint8Array());
		const result = await run("https://grpc.biliapi.net/" + path, frame);
		assert.equal(result.headers["grpc-status"], "0", path);
		if (path.endsWith("/DmSegMobile")) assert.equal(result.body, frame);
		if (comment) assert.equal(MainListReply.fromBinary(gRPC.decode(result.body)).cm, undefined);
	}
});
