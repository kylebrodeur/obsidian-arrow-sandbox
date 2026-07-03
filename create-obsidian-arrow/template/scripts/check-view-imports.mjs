#!/usr/bin/env node
/**
 * Two checks:
 * 1. Cross-view boundary: files inside src/views/<View>/ must not be imported
 *    from outside src/views/<View>/. Exit 1 on violation.
 * 2. Primitive promotion: files inside any src/views/<View>/ imported by 2+
 *    different view directories — suggest promotion to src/components/.
 *    Warning only, exit 0.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src");
const viewsDir = path.join(srcDir, "views");
const toolsDir = path.join(root, "tools");

function walk(dir, results = []) {
	if (!fs.existsSync(dir)) return results;
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) walk(full, results);
		else if (entry.name.endsWith(".ts") || entry.name.endsWith(".mjs")) results.push(full);
	}
	return results;
}

// Collect all .ts and .mjs files from src/ and tools/
const allTs = [...walk(srcDir), ...walk(toolsDir)];

// Map: absolute path → set of importing files
const importedBy = new Map();

const importRe = /(?:import|from)\s+["']([^"']+)["']/g;

for (const file of allTs) {
	const content = fs.readFileSync(file, "utf8");
	importRe.lastIndex = 0;
	let m = importRe.exec(content);
	while (m !== null) {
		const imp = m[1];
		if (imp.startsWith(".")) {
			const dir = path.dirname(file);
			const resolved = path.resolve(dir, imp);

			// Try with .ts extension if not already present
			let targetPath = resolved;
			if (!resolved.endsWith(".ts") && !resolved.endsWith(".mjs") && !fs.existsSync(resolved)) {
				if (fs.existsSync(`${resolved}.ts`)) {
					targetPath = `${resolved}.ts`;
				} else if (fs.existsSync(`${resolved}.mjs`)) {
					targetPath = `${resolved}.mjs`;
				}
			}

			if (!importedBy.has(targetPath)) importedBy.set(targetPath, new Set());
			importedBy.get(targetPath).add(file);
		}
		m = importRe.exec(content);
	}
}

// Get all view directories
const viewDirs = fs.existsSync(viewsDir)
	? fs
			.readdirSync(viewsDir, { withFileTypes: true })
			.filter((e) => e.isDirectory())
			.map((e) => path.join(viewsDir, e.name))
	: [];

if (viewDirs.length === 0) {
	console.log("check:imports — no cross-view boundary violations ✓");
	process.exit(0);
}

let violations = 0;
const promotionCandidates = [];

for (const viewDir of viewDirs) {
	const viewFiles = walk(viewDir);
	for (const viewFile of viewFiles) {
		const importers = importedBy.get(viewFile) ?? new Set();

		// Check 1: any importer outside this view dir?
		for (const importer of importers) {
			if (!importer.startsWith(viewDir)) {
				console.error(
					`VIOLATION: ${path.relative(root, viewFile)} imported from outside its view folder:\n` +
						`  by ${path.relative(root, importer)}`
				);
				violations++;
			}
		}

		// Check 2: imported by 2+ different view dirs?
		const importingViewDirs = new Set(
			[...importers]
				.map((imp) => {
					const rel = path.relative(viewsDir, imp);
					if (rel.startsWith("..")) return null;
					if (!rel.includes("/")) return null;
					return path.join(viewsDir, rel.split("/")[0]);
				})
				.filter(Boolean)
		);
		if (importingViewDirs.size >= 2) {
			promotionCandidates.push({
				file: path.relative(root, viewFile),
				importedBy: importingViewDirs.size,
			});
		}
	}
}

if (promotionCandidates.length > 0) {
	console.warn(
		"\nPromotion candidates (used in 2+ view directories — consider moving to src/components/):"
	);
	for (const c of promotionCandidates) {
		console.warn(`  ${c.file}  (${c.importedBy} view directories)`);
	}
}

if (violations > 0) {
	console.error(
		`\ncheck:imports — ${violations} cross-view boundary violation(s). Move the file to src/components/ or keep it internal.`
	);
	process.exit(1);
}

console.log("check:imports — no cross-view boundary violations ✓");
process.exit(0);
