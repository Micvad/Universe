import { access, readFile, writeFile } from "node:fs/promises";
import commonjs from "@rollup/plugin-commonjs";
import { nodeResolve } from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import { rollup } from "rollup";

// 从同一份处理逻辑按服务裁剪，避免每次执行都加载全部消息定义。
// Specialize the shared handler by service to avoid loading unrelated schemas on every invocation.
const groups = {
	json: [],
	dm: ["bilibili.community.service.dm.v1.DM"],
	view: ["bilibili.app.view.v1.View", "bilibili.app.viewunite.v1.View", "bilibili.app.playerunite.v1.Player"],
	reply: ["bilibili.main.community.reply.v1.Reply", "bilibili.main.community.reply.v2.Reply"],
	dynamic: ["bilibili.app.dynamic.v2.Dynamic"],
	search: ["bilibili.polymer.app.search.v1.Search"],
	player: ["bilibili.app.playurl.v1.PlayURL", "bilibili.pgc.gateway.player.v2.PlayURL", "bilibili.app.interface.v1.Teenagers"],
};
const base = "https://raw.githubusercontent.com/Micvad/Universe/fix/surge-memory/ADBlock/";
const original = await readFile("dist/BiliBili.ADBlock.sgmodule", "utf8");
const moduleText = original
	.replace(/^#!name = .*/m, "#!name = t: ADBlock · Surge 低内存测试")
	.replace(/https:\/\/raw\.githubusercontent\.com\/Micvad\/Universe\/(?:main|dev)\/ADBlock\//g, base)
	.replace(/^.*type=http-response,.*$/gm, line => {
		const route = line.split(" = ")[0];
		const group = route.endsWith(".json") ? "json" : route.split("ADBlock.")[1].split(".")[0];
		const target = ["playurl", "pgc", "interface"].includes(group) ? "player" : group;
		if (!Object.hasOwn(groups, target)) throw new Error(route);
		const limit = target === "dm" ? 262144 : 524288;
		if (!line.includes("max-size=")) line = line.replace("requires-body=1,", "requires-body=1, max-size=" + limit + ",");
		return line.replace("dist/response.bundle.js", "dist/memory-" + target + ".js");
	});

for (const [group, services] of Object.entries(groups)) {
	const bundle = await rollup({
		input: "./src/response.js",
		treeshake: { moduleSideEffects: id => !id.replaceAll("\\", "/").includes("/@biliverse/protobuf/") },
		plugins: [
			nodeResolve(),
			commonjs(),
			{
				name: "surge-service",
				transform(code, id) {
					const file = id.replaceAll("\\", "/");
					if (file.endsWith("/@nsnanocat/util/getStorage.mjs") || file.endsWith("/src/function/setENV.mjs")) {
						return code.replace(/^(\s*)Console\.(debug|info)\((?=[^\n]*JSON\.stringify\()/gm, '$1if (Console.logLevel === "DEBUG" || Console.logLevel === "ALL") Console.$2(');
					}
					if (!file.endsWith("/src/process/Response.mjs")) return null;
					const response = this.parse(code).body.find(node => node.declaration?.id?.name === "Response");
					const format = response.declaration.body.body.find(node => node.discriminant?.name === "FORMAT");
					const binary = format.cases.find(node => node.test?.value === "application/octet-stream");
					const host = binary.consequent[0].body.find(node => node.discriminant?.name === "FORMAT")
						.cases.flatMap(node => node.consequent).find(node => node.discriminant?.property?.name === "hostname");
					const rpc = host.cases.flatMap(node => node.consequent).find(node => node.type === "SwitchStatement");
					const keep = group === "json" ? ["text/json", "application/json"] : ["application/grpc", "application/grpc+proto", "application/grpc-web", "application/octet-stream"];
					const selected = rpc.cases.filter(node => services.includes(node.test?.value));
					if (selected.length !== services.length || !format.cases.some(node => node.test?.value === "application/json")) throw new Error(group);
					const omit = format.cases.filter(node => !keep.includes(node.test?.value));
					if (group !== "json") omit.push(...rpc.cases.filter(node => !selected.includes(node)));
					for (const node of omit.sort((a, b) => b.start - a.start)) code = code.slice(0, node.start) + code.slice(node.end);
					return "const SURGE_LOW_MEMORY = true;\n" + code;
				},
			},
			terser(),
		],
		onwarn(warning, warn) {
			if (warning.code !== "THIS_IS_UNDEFINED") warn(warning);
		},
	});
	try {
		await bundle.write({ file: "dist/memory-" + group + ".js", format: "es" });
	} finally {
		await bundle.close();
	}
}
for (const part of moduleText.split(base).slice(1)) await access(part.match(/^[a-zA-Z0-9_./-]+/)[0]);
await writeFile("dist/BiliBili.ADBlock.memory.sgmodule", moduleText);
