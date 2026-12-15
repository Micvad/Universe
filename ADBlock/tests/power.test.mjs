import assert from "node:assert/strict";
import test from "node:test";

globalThis.$environment = { "surge-version": "mock" };
globalThis.$argument = {};
const { Response } = await import("../src/process/Response.mjs");
const { Request } = await import("../src/process/Request.mjs");
const { default: gRPC } = await import("@nsnanocat/grpc");
const url = "https://app.bilibili.com/x/v2/feed/index?device=phone";
const ad = { card_type: "cm_v2", card_goto: "ad_web_s" };
const small = { card_type: "small_cover_v9", card_goto: "av" };
const cards = [1, 2, 3, 4].map(id => ({ ...small, id }));

test("three phone ads share a single refill and consume cached cards in order", async () => {
	const store = {};
	let reads = 0, writes = 0, calls = 0;
	globalThis.$persistentStore = {
		read(key) {
			reads++;
			return store[key] ?? null;
		},
		write(value, key) {
			writes++;
			store[key] = value;
			return true;
		},
	};
	globalThis.$httpClient = {
		get(options, callback) {
			calls++;
			queueMicrotask(() => callback(null, { status: 200, headers: {} }, JSON.stringify({ code: 0, data: { items: [...cards, ad] } })));
		},
	};
	for (const [items, expected, counts] of [
		[[ad, ad, ad], [cards[3], cards[2], cards[1]], [1, 3, 1]],
		[[small, ad], [small, cards[0]], [1, 6, 2]],
		[[small], [small], [1, 7, 2]],
	]) {
		const result = await Response({ url, headers: {} }, { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: 0, data: { items, cursor: 42 } }) });
		assert.deepEqual(JSON.parse(result.body).data, { items: expected, cursor: 42 });
		assert.deepEqual([calls, reads, writes], counts);
	}
});

test("async cache depletion and failed refill preserve real cards without retries", async () => {
	let reads = 0, writes = 0, calls = 0;
	const kv = {
		async getItem(key, fallback) {
			if (key !== "@Biliverse.Index.Caches") return fallback;
			reads++;
			return [cards[0]];
		},
		async setItem(key, value) {
			writes++;
			assert.equal(key, "@Biliverse.Index.Caches");
			assert.deepEqual(value, []);
		},
	};
	globalThis.$httpClient = { get(options, callback) { calls++; callback("offline"); } };
	const body = JSON.stringify({ code: 0, data: { items: [ad, small, ad, ad] } });
	const result = await Response({ url, headers: {} }, { headers: { "Content-Type": "application/json" }, body }, kv);
	assert.deepEqual(JSON.parse(result.body).data.items, [cards[0], small]);
	assert.deepEqual([calls, reads, writes], [1, 1, 1]);
});

test("disabled segment processing bypasses codecs but keeps status handling", async t => {
	globalThis.$persistentStore = { read: () => null };
	const decode = t.mock.method(gRPC, "decode");
	const encode = t.mock.method(gRPC, "encode");
	const segment = "https://grpc.biliapi.net/bilibili.community.service.dm.v1.DM/DmSegMobile";
	const body = new Uint8Array(5);
	for (const format of ["application/grpc", "application/grpc+proto"]) {
		const request = { url: segment, headers: { "User-Agent": "bili-blue/1" }, method: "POST" };
		assert.equal((await Request(request)).$request, request);
		const result = await Response(request, { headers: { "content-type": format }, body });
		assert.equal(result.body, body);
		assert.equal(result.headers["grpc-status"], "0");
	}
	assert.equal(decode.mock.callCount(), 0);
	assert.equal(encode.mock.callCount(), 0);
	globalThis.$argument = { DM: { Colorful: true } };
	await Response({ url: segment, headers: {} }, { headers: { "content-type": "application/grpc" }, body });
	assert.equal(decode.mock.callCount(), 1);
	assert.equal(encode.mock.callCount(), 1);
});
