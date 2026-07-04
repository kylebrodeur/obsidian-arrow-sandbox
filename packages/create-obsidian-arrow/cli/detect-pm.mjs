import fs from "node:fs";
import path from "node:path";

const LOCK = [
	["bun.lockb", "bun"],
	["pnpm-lock.yaml", "pnpm"],
	["yarn.lock", "yarn"],
	["package-lock.json", "npm"],
];

/** Detect the package manager governing `dir` from its lockfile.
 * Falls back to npm. `exec` is the argv prefix for running a script. */
export function detectPM(dir = process.cwd()) {
	for (const [f, name] of LOCK) {
		if (fs.existsSync(path.join(dir, f))) {
			return { name, exec: name === "yarn" ? ["yarn"] : [name, "run"] };
		}
	}
	return { name: "npm", exec: ["npm", "run"] };
}
