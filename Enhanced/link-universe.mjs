import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { access, readFile, readdir, writeFile } from "node:fs/promises";
import pkg from "./package.json" with { type: "json" };

const project = "Enhanced";
const testing = existsSync("../.git") && execFileSync("git", ["branch", "--show-current"], { encoding: "utf8" }).trim() === "dev";
const prefix = testing ? "t: " : "";
const root = "https://raw.githubusercontent.com/Micvad/Universe/";
const base = root + (testing ? "dev/" : "main/") + project + "/";
const upstream = `https://github.com/Biliverse/${project}/`;
for (const file of await readdir("dist")) {
	if (file.endsWith(".js") || file.endsWith(".json")) continue;
	const path = "dist/" + file;
	const original = await readFile(path, "utf8");
	const output = original
		.replace(/^(#!name = |name: ["'])(?:t: )?(?:MyUniverse · )?/, "$1" + (file.endsWith(".yaml") ? prefix + pkg.organizationName + " · " : prefix))
		.replaceAll(root + "main/" + project + "/", base)
		.replaceAll(root + "dev/" + project + "/", base)
		.replaceAll(upstream + "releases/download/v" + pkg.version + "/", base + "dist/")
		.replaceAll(upstream + "raw/main/", base)
		.replaceAll(`https://raw.githubusercontent.com/Biliverse/${project}/v${pkg.version}/`, base);
	if (output.includes(upstream) || output.includes("raw.githubusercontent.com/Biliverse/")) throw new Error(path);
	for (const part of output.split(base).slice(1)) {
		const resource = part.match(/^[a-zA-Z0-9_./-]+/)[0];
		await access(resource);
	}
	if (original !== output) await writeFile(path, output);
}
