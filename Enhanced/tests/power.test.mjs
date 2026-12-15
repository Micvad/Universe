import assert from "node:assert/strict";
import test from "node:test";

globalThis.$environment = { "surge-version": "mock" };
globalThis.$argument = {};
const { Response } = await import("../src/process/Response.mjs");
const { Request } = await import("../src/process/Request.mjs");
const base = "https://app.bilibili.com";
const headers = { "Content-Type": "application/json; charset=utf-8" };

test("unused routes skip storage and disabled customizations skip body parsing", async () => {
	let reads = 0;
	globalThis.$persistentStore = {
		read() {
			reads++;
			return JSON.stringify({ Enhanced: { Settings: { Home: { Switch: false }, Region: { Switch: false }, Mine: { Switch: false } } } });
		},
	};
	const response = { headers, get body() { throw new Error("unexpected body access"); } };
	const bubble = { url: base + "/x/resource/show/tab/bubble" };
	assert.equal((await Request(bubble)).$request, bubble);
	assert.equal(await Response(bubble, response), response);
	assert.equal(reads, 0);
	for (const path of ["/x/resource/show/tab/v2", "/x/v2/region/index", "/x/v2/channel/region/list"]) {
		assert.equal(await Response({ url: base + path }, response), response);
	}
	assert.equal(reads, 3);
	const mine = await Response({ url: base + "/x/v2/account/mine" }, { headers, body: JSON.stringify({ code: 0, data: { sections_v2: [] } }) });
	assert.match(mine.body, /129515498/);
});
