#!/usr/bin/env node
/**
 * Checks that every class used as an ancestor selector in CSS
 * (e.g. ".my-shell .descendant" — the ".my-shell" part) also appears
 * in at least one Arrow template in src/ or tools/.
 *
 * Catches "designed layer never wired up" bugs: CSS exists, is imported,
 * but the ancestor class is never applied to a component root.
 *
 * Exit 1 on violations (ancestor classes with zero template occurrences).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src");
const toolsDir = path.join(root, "tools");

function walk(dir, ext, results = []) {
	if (!fs.existsSync(dir)) return results;
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) walk(full, ext, results);
		else if (entry.name.endsWith(ext)) results.push(full);
	}
	return results;
}

// Collect all ancestor selector classes from CSS files in src/ and tools/
// Pattern: .ancestor-class followed by whitespace and another selector
const ancestorRe = /\.([\w-]+)\s+[.#\[a-zA-Z]/g;
const cssFiles = [...walk(srcDir, ".css"), ...walk(toolsDir, ".css")];
const ancestorClasses = new Map(); // class → [cssFile, ...]

for (const cssFile of cssFiles) {
	const content = fs.readFileSync(cssFile, "utf8");
	ancestorRe.lastIndex = 0;
	let m = ancestorRe.exec(content);
	while (m !== null) {
		const cls = m[1];
		if (!ancestorClasses.has(cls)) ancestorClasses.set(cls, []);
		ancestorClasses.get(cls).push(path.relative(root, cssFile));
		m = ancestorRe.exec(content);
	}
}

if (ancestorClasses.size === 0) {
	console.log("check:scope — no ancestor selectors found ✓");
	process.exit(0);
}

// Check each ancestor class appears in at least one .ts template in src/ or tools/
const tsFiles = [...walk(srcDir, ".ts"), ...walk(toolsDir, ".ts")];
const tsContent = tsFiles.map((f) => fs.readFileSync(f, "utf8")).join("\n");

let violations = 0;
for (const [cls, cssFilePaths] of ancestorClasses) {
	// Check if the class string appears anywhere in templates
	// (as a class="..." value or in a reactive class expression)
	if (!tsContent.includes(cls)) {
		console.error(
			`VIOLATION: .${cls} used as ancestor selector in CSS but never applied in any template:`
		);
		for (const f of cssFilePaths) console.error(`  defined in: ${f}`);
		violations++;
	}
}

if (violations > 0) {
	console.error(
		`check:scope — ${violations} ancestor class(es) never applied in templates.\nAdd the class to a component root or remove the CSS rules.`
	);
	process.exit(1);
}

console.log(`check:scope — all ${ancestorClasses.size} ancestor classes verified in templates ✓`);
