import fs from "node:fs";
import path from "node:path";

/**
 * Walk up from `cwd` to the nearest ancestor directory containing a
 * `package.json`. Throws if none is found before the filesystem root.
 * @returns {string} absolute path to the project root directory.
 */
export function resolveProjectRoot(cwd = process.cwd()) {
	let dir = path.resolve(cwd);
	while (true) {
		if (fs.existsSync(path.join(dir, "package.json"))) return dir;
		const parent = path.dirname(dir);
		if (parent === dir) break;
		dir = parent;
	}
	throw new Error("not inside a project (no package.json found)");
}
