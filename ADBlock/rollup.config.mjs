import { readFile } from "node:fs/promises";
import commonjs from "@rollup/plugin-commonjs";
import { nodeResolve } from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import pkg from "./package.json" with { type: "json" };

/**
 * 从同次构建的 JSON 生成非原生 Mock 平台的纯配置响应，不包含页面或存储操作。
 * Emit config-only responses for non-native Mock platforms, without pages or persistence.
 * @param {string} [suffix] 开发版文件后缀 / Development filename suffix.
 * @returns {import("rollup").Plugin} 配置产物插件 / Configuration artifact plugin.
 */
export function configAsset(suffix = "") {
	return {
		name: "boxjs-config",
		async generateBundle() {
			const body = await readFile(`./dist/BiliBili.ADBlock${suffix}.boxjs.json`, "utf8");
			const version = process.env.BUILD_VERSION || pkg.version || "dev";
			const source = `const response = {status: 200, headers: {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-PreferencePanes-Version":${JSON.stringify(version)}}, body: $request.method === "HEAD" ? "" : ${JSON.stringify(body)}};\n$done(typeof $task === "undefined" ? {response} : {...response, status:"HTTP/1.1 200 OK"});\n`;
			this.emitFile({ type: "asset", fileName: `config${suffix}.bundle.js`, source });
		},
	};
}

const banner = `/* Version: ${process.env.BUILD_VERSION || pkg.version} */\n/* 项目主页：${pkg.homepage} */\n/* Project homepage: ${pkg.homepage} */`;

// 避免在调试日志关闭时序列化整个共享缓存和每项设置。
// Avoid serializing the shared cache and each setting when debug logging is disabled.
const lazyStorageLogs = {
	name: "lazy-storage-logs",
	transform(code, id) {
		if (!id.replaceAll("\\", "/").endsWith("/@nsnanocat/util/getStorage.mjs")) return null;
		return code.replace(/^(\t*)Console\.debug\((?=[^\n]*JSON\.stringify\()/gm, '$1if (Console.logLevel === "DEBUG" || Console.logLevel === "ALL") Console.debug(');
	},
};

export default [
	{
		input: "./src/request.js",
		output: { file: "./dist/request.bundle.js", format: "es", banner },
		plugins: [nodeResolve(), lazyStorageLogs, commonjs(), terser(), configAsset()],
	},
	{
		input: "./src/response.js",
		output: { file: "./dist/response.bundle.js", format: "es", banner },
		plugins: [nodeResolve(), lazyStorageLogs, commonjs(), terser()],
	},
];
