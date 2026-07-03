#!/usr/bin/env node
/**
 * Finds .css files under src/ and tools/ that have no TypeScript importer.
 * A .css file with no importer is dead CSS — safe to delete.
 * Exit 1 on violations.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src");
const toolsDir = path.join(root, "tools");

function walk(dir, results = []) {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) walk(full, results);
		else results.push(full);
	}
	return results;
}

const allFiles = [];
if (fs.existsSync(srcDir)) {
	allFiles.push(...walk(srcDir));
}
if (fs.existsSync(toolsDir)) {
	allFiles.push(...walk(toolsDir));
}

const cssFiles = allFiles.filter((f) => f.endsWith(".css"));
const tsFiles = allFiles.filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));

// Build a set of all imported CSS paths (resolved)
const importedCss = new Set();
const importRe = /import\s+["']([^"']+\.css)["']/g;

for (const tsFile of tsFiles) {
	const content = fs.readFileSync(tsFile, "utf8");
	importRe.lastIndex = 0;
	let m = importRe.exec(content);
	while (m !== null) {
		const resolved = path.resolve(path.dirname(tsFile), m[1]);
		importedCss.add(resolved);
		m = importRe.exec(content);
	}
}

const orphaned = cssFiles.filter((f) => !importedCss.has(f));

if (orphaned.length === 0) {
	console.log("check:css — no orphaned CSS files found ✓");
	process.exit(0);
}

console.error(`check:css — ${orphaned.length} orphaned CSS file(s) found:`);
for (const f of orphaned) {
	console.error(`  ${path.relative(root, f)}`);
}
console.error("Each .css file must be imported by a .ts file in the same directory.");
process.exit(1);
