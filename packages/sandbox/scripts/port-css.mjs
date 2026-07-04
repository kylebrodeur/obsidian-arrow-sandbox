#!/usr/bin/env node
/**
 * PostCSS prefix pipeline — port time only, never modifies source files.
 *
 * Usage: pnpm port:css
 *
 * Reads porting.config.json, walks CSS files matching `include` globs,
 * prefixes all class selectors with `cssPrefix`, writes prefixed output
 * to `outDir/`. Also generates outDir/index.css that @imports all outputs.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const configPath = path.join(root, "porting.config.json");

if (!fs.existsSync(configPath)) {
	console.error("porting.config.json not found. Create it at the project root.");
	process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const {
	cssPrefix = "my-plugin-",
	outDir = "port-output/css",
	include = [],
	viewSubScope = false,
} = config;

// Kebab-case a PascalCase view name for the ancestor selector.
function toKebab(name) {
	return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

// Collect CSS files matching include patterns (simple glob expansion)
function matchesGlob(file, pattern) {
	// Convert glob to regex: ** → .*, * → [^/]*
	const re = new RegExp(
		`^${pattern.replace(/\*\*/g, "@@").replace(/\*/g, "[^/]*").replace(/@@/g, ".*")}$`
	);
	return re.test(file);
}

function walk(dir, results = []) {
	if (!fs.existsSync(dir)) return results;
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) walk(full, results);
		else if (entry.name.endsWith(".css")) results.push(full);
	}
	return results;
}

const allCss = walk(path.join(root, "src"));
const cssFiles = allCss.filter((f) => {
	const rel = path.relative(root, f).replace(/\\/g, "/");
	return include.some((pattern) => matchesGlob(rel, pattern));
});

if (cssFiles.length === 0) {
	console.log("No CSS files matched include patterns.");
	process.exit(0);
}

// PostCSS plugin: prefix all class selectors; optionally prepend an ancestor.
// When ancestorClass is provided (viewSubScope for view-folder CSS), every rule
// selector gains the ancestor: ".composer" → ".vault-mind-chat-view .vault-mind-composer"
const prefixPlugin = (prefix, ancestorClass) => ({
	postcssPlugin: "postcss-prefix-classes",
	Rule(rule) {
		rule.selector = rule.selector.replace(/\.([a-zA-Z][\w-]*)/g, `.${prefix}$1`);
		if (ancestorClass) {
			rule.selector = rule.selector
				.split(",")
				.map((s) => `${ancestorClass} ${s.trim()}`)
				.join(", ");
		}
	},
});
prefixPlugin.postcss = true;

const outDirAbs = path.join(root, outDir);
fs.mkdirSync(outDirAbs, { recursive: true });

const outputFiles = [];

for (const cssFile of cssFiles) {
	const rel = path.relative(path.join(root, "src"), cssFile).replace(/\\/g, "/");
	const outFile = path.join(outDirAbs, rel);
	fs.mkdirSync(path.dirname(outFile), { recursive: true });

	// Determine view ancestor class when viewSubScope is enabled.
	// src/views/ChatView/X.css → ancestor ".vault-mind-chat-view"
	let ancestorClass = null;
	if (viewSubScope) {
		const viewMatch = rel.match(/^views\/([^/]+)\//);
		if (viewMatch) {
			ancestorClass = `.${cssPrefix}${toKebab(viewMatch[1])}`;
		}
	}

	const source = fs.readFileSync(cssFile, "utf8");
	const result = await postcss([prefixPlugin(cssPrefix, ancestorClass)]).process(source, {
		from: cssFile,
		to: outFile,
	});

	fs.writeFileSync(outFile, result.css);
	outputFiles.push(path.relative(outDirAbs, outFile).replace(/\\/g, "/"));
	console.log(`Prefixed: ${rel} → ${path.relative(root, outFile)}`);
}

// Generate index.css
const indexContent = `${outputFiles.map((f) => `@import "./${f}";`).join("\n")}\n`;
fs.writeFileSync(path.join(outDirAbs, "index.css"), indexContent);
console.log(`\nGenerated: ${outDir}/index.css (${outputFiles.length} files)`);
