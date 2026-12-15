import assert from "node:assert/strict";
import test from "node:test";

globalThis.$environment = { "surge-version": "live-test" };
globalThis.$argument = {};
const { Response } = await import("../src/process/Response.mjs");
const url = "https://api.live.bilibili.com/xlive/app-interface/v2/index/feed?page=1";
const headers = { "Content-Type": "application/json" };
const banner = { card_data: { banner_v2: { list: [{ title: "BLS", pic: "poster.jpg" }] } } };
const following = { card_data: { my_follow: { list: [{ roomid: 7 }] } } };
const room = { card_data: { small_card_v1: { roomid: 9 } } };

test("Surge ADBlock alone removes live banners and ads without losing follows or rooms", async () => {
	globalThis.$persistentStore = { read: () => null };
	const cards = [banner, following, { card_data: { small_card_v1: { is_ad: 1 } } }, room];
	const body = JSON.stringify({ code: 0, data: { card_list: cards, page: 1 } });
	const response = await Response({ url }, { headers, body });
	assert.deepEqual(JSON.parse(response.body).data, { card_list: [following, room], page: 1 });
});

test("Surge respects saved ADBlock preferences and leaves errors alone", async () => {
	for (const [enabled, code] of [[false, 0], ["false", 0], [true, -400]]) {
		globalThis.$persistentStore = { read: key => key === "Biliverse" ? JSON.stringify({ ADBlock: { Settings: { Xlive: { HideBanner: enabled } } } }) : null };
		const body = JSON.stringify({ code, data: { card_list: [banner, room] } });
		const response = await Response({ url }, { headers, body });
		assert.deepEqual(JSON.parse(response.body).data.card_list, [banner, room]);
	}
});

test("live banners and live ads have independent switches", async () => {
	const ad = { card_data: { small_card_v1: { is_ad: true } } };
	const body = JSON.stringify({ code: 0, data: { card_list: [banner, ad, room] } });
	globalThis.$persistentStore = { read: key => key === "Biliverse" ? JSON.stringify({ Enhanced: { Settings: { Live: { HideBanner: false } } } }) : null };
	for (const [hideBanner, blockAds, expected] of [[true, false, [ad, room]], [false, true, [banner, room]], [false, false, [banner, ad, room]]]) {
		globalThis.$argument = { Xlive: { HideBanner: hideBanner, AD: blockAds } };
		const result = await Response({ url }, { headers, body });
		assert.deepEqual(JSON.parse(result.body).data.card_list, expected);
	}
});
