import assert from "node:assert/strict";
import test from "node:test";

globalThis.$environment = { "surge-version": "feed-test" };
globalThis.$persistentStore = { read: () => null };
const { Response } = await import("../src/process/Response.mjs");
const url = "https://app.bilibili.com/x/v2/feed/index?device=phone";
const large = { card_type: "large_cover_v9", card_goto: "inline_av_v2", goto: "av" };
const small = { card_type: "small_cover_v9", card_goto: "av" };
const headers = { "Content-Type": "application/json; charset=utf-8" };

test("home feed removes full-width videos, preserving small videos, live cards and metadata", async () => {
	globalThis.$argument = {};
	const keep = [small, { card_type: "small_cover_v9", card_goto: "live" }, { card_type: "large_cover_v9", card_goto: "live" }, { card_type: "small_cover_v10", card_goto: "inline_av_v2" }];
	const body = JSON.stringify({ code: 0, data: { cursor: 42, items: [large, ...keep, { card_type: "large_cover_v10", goto: "av" }] } });
	const result = await Response({ url }, { headers, body });
	assert.deepEqual(JSON.parse(result.body).data, { cursor: 42, items: keep });
});

test("large video switch is independent of ads and limited to successful home feeds", async () => {
	for (const [target, code, enabled, expected] of [
		[url, 0, false, [large, small]],
		[url, 0, true, [small]],
		[url, -400, true, [large, small]],
		[url.replace("index?", "index/story?"), 0, true, [large, small]],
	]) {
		globalThis.$argument = { Feed: { AD: false, HideLargeVideo: enabled, Story: false } };
		const body = JSON.stringify({ code, data: { items: [large, small] } });
		const result = await Response({ url: target }, { headers, body });
		assert.deepEqual(JSON.parse(result.body).data.items, expected);
	}
});

test("a cached large video cannot return through ad replacement", async () => {
	globalThis.$argument = { Feed: { AD: true, HideLargeVideo: true } };
	const cache = new Map([["@Biliverse.Index.Caches", [large]]]);
	const kv = { getItem: (key, fallback) => cache.get(key) ?? fallback, setItem: (key, value) => cache.set(key, value) };
	const body = JSON.stringify({ code: 0, data: { items: [{ card_type: "cm_v2", card_goto: "ad_web_s" }, small] } });
	const result = await Response({ url }, { headers, body }, kv);
	assert.deepEqual(cache.get("@Biliverse.Index.Caches"), []);
	assert.deepEqual(JSON.parse(result.body).data.items, [small]);
});
