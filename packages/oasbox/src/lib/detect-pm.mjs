import fs from "node:fs";
import path from "node:path";

const LOCK = [
	["bun.lockb", "bun"],
	["pnpm-lock.yaml", "pnpm"],
	["yarn.lock", "yarn"],
	["package-lock.json", "npm"],
];

export function detectPM(dir = process.cwd()) {
	for (const [file, name] of LOCK) {
		if (fs.existsSync(path.join(dir, file))) return { name, exec: runner(name) };
	}
	return { name: "npm", exec: runner("npm") };
}

function runner(name) {
	if (name === "yarn") return ["yarn"];
	return [name, "run"];
}
