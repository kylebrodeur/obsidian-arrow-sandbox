#!/usr/bin/env node
/**
 * Regenerate create-obsidian-arrow/template/ from the sandbox package itself, so
 * the vendored template never drifts from the real, verified project. Run after
 * changing the sandbox: `pnpm create:sync` (from the workspace root).
 *
 * Copies packages/sandbox into template/, excluding build/VCS artifacts, and
 * renames .gitignore -> _gitignore (npm omits .gitignore from published
 * tarballs; the initializer restores it on scaffold).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)); // packages/create-obsidian-arrow/scripts
const pkgRoot = path.resolve(here, ".."); // packages/create-obsidian-arrow
const sandboxRoot = path.resolve(pkgRoot, "..", "sandbox"); // packages/sandbox
const templateDir = path.join(pkgRoot, "template");

// Top-level entries (of the sandbox package) never copied into the template.
// `public` holds the extracted (proprietary) app.css — scaffolded projects
// regenerate it with `pnpm pull-css`, so we never vendor or redistribute it.
const EXCLUDE_TOP = new Set([
	"node_modules",
	"dist",
	".git",
	".DS_Store",
	"public",
	// Skills aren't vendored into scaffolds — they're pulled from the published
	// repo by `pnpm skills:install` (source of truth, always current).
	"skills",
]);

// Nested paths (relative to the sandbox root) never copied into the template.
// The design spec is dev-history for this repo — end users don't need it.
const EXCLUDE_REL = new Set(["docs/superpowers"]);

function copyDir(src, dest, isRoot) {
	fs.mkdirSync(dest, { recursive: true });
	for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
		if (isRoot && EXCLUDE_TOP.has(entry.name)) {
			continue;
		}
		if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".DS_Store") {
			continue;
		}
		// Skip husky internals; only the hook scripts are vendored.
		if (entry.name === "_" && path.basename(src) === ".husky") {
			continue;
		}
		const srcPath = path.join(src, entry.name);
		if (EXCLUDE_REL.has(path.relative(sandboxRoot, srcPath))) {
			continue;
		}
		const destName = isRoot && entry.name === ".gitignore" ? "_gitignore" : entry.name;
		const destPath = path.join(dest, destName);
		if (entry.isDirectory()) {
			copyDir(srcPath, destPath, false);
		} else {
			fs.copyFileSync(srcPath, destPath);
		}
	}
}

fs.rmSync(templateDir, { recursive: true, force: true });
copyDir(sandboxRoot, templateDir, true);
console.log(`Synced template/ from ${path.relative(process.cwd(), sandboxRoot) || "."}`);
