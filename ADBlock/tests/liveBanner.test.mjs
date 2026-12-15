import assert from "node:assert/strict";
import test from "node:test";

globalThis.$environment = { "stash-version": "live-test" };
globalThis.$persistentStore = { read: () => null };
const { Response } = await import("../src/process/Response.mjs");
const feed = "https://api.live.bilibili.com/xlive/app-interface/v2/index/feed?page=1";
const headers = { "Content-Type": "application/json; charset=utf-8" };

test("live feed removes banner variants and preserves room cards, order and pagination", async () => {
	globalThis.$argument = {};
	const keep = [{ card_data: { small_card_v1: { banner: "room" }, banner_v2: null } }, { card_type: "area_list" }, { card_type: "banner_notice" }, null];
	const body = JSON.stringify({ code: 0, data: { page: 1, card_list: [keep[0], { card_data: { banner_v2: {} } }, { card_type: "bannerV2" }, { card_type: "banner.v2" }, { card_data: { banner_v3: [] } }, ...keep.slice(1)] } });
	const result = await Response({ url: feed }, { headers, body });
	assert.deepEqual(JSON.parse(result.body), { code: 0, data: { page: 1, card_list: keep } });
});

test("disabled filtering, errors, unrelated paths and unexpected data stay unchanged", async () => {
	const sample = { code: 0, data: { card_list: [{ card_type: "banner_v2" }] } };
	for (const [url, enabled, input] of [
		[feed, false, sample],
		[feed, true, { ...sample, code: -400 }],
		[feed, true, { data: { card_list: {} } }],
		[feed.replace("index/feed", "room/recList"), true, sample],
	]) {
		globalThis.$argument = { Xlive: { HideBanner: String(enabled) } };
		const body = JSON.stringify(input, null, 2);
		assert.deepEqual(JSON.parse((await Response({ url }, { headers, body })).body), input);
	}
});
