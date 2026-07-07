#!/usr/bin/env node
/**
 * Regenerate create-obsidian-arrow/template/ as a COMPLETE, self-contained,
 * single-package standalone project — not a monorepo package.
 *
 * Phase 0 split the project's identity between the workspace root and
 * packages/sandbox. A scaffolded project is standalone, so this script:
 *
 *   1. Copies the sandbox app (packages/sandbox/*) into template/.
 *   2. Overlays root-level project files (biome.json, .gitignore, .husky,
 *      README/AGENTS/CLAUDE/LICENSE, docs/ minus superpowers).
 *   3. Synthesizes template/package.json = sandbox package.json + the root
 *      scripts/deps a standalone project needs (husky, lint-staged, oasbox,
 *      skills:* + prepare/postinstall wiring).
 *
 * Run after changing the sandbox or root: `pnpm create:sync`.
 * .gitignore is vendored as _gitignore (npm omits .gitignore from tarballs;
 * the initializer restores it on scaffold).
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalHash } from "../cli/hash.mjs";
import { LIBRARY, loadPrimitivesManifest, primitivesManifestPath, walkFiles } from "../cli/lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)); // packages/create-obsidian-arrow/scripts
const pkgRoot = path.resolve(here, ".."); // packages/create-obsidian-arrow
const sandboxRoot = path.resolve(pkgRoot, "..", "sandbox"); // packages/sandbox
const workspaceRoot = path.resolve(sandboxRoot, "..", ".."); // repo root
const oasboxRoot = path.resolve(pkgRoot, "..", "oasbox"); // packages/oasbox
const templateDir = path.join(pkgRoot, "template");

// Top-level entries of the sandbox package never copied into the template.
// `public` holds the extracted (proprietary) app.css — scaffolded projects
// regenerate it with `pnpm pull-css`, so we never vendor or redistribute it.
const EXCLUDE_TOP = new Set([
	"node_modules",
	"dist",
	".git",
	".DS_Store",
	"public",
	// Skills aren't vendored into scaffolds — pulled from the published repo.
	"skills",
	// package.json is synthesized below, not copied verbatim.
	"package.json",
]);

function skip(name) {
	return name === "node_modules" || name === ".git" || name === ".DS_Store";
}

/** Copy a directory tree; renames root-level .gitignore → _gitignore.
 * `relBase` anchors EXCLUDE_REL checks to the source root. */
function copyDir(src, dest, isRoot, relBase, excludeRel) {
	fs.mkdirSync(dest, { recursive: true });
	for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
		if (skip(entry.name)) {
			continue;
		}
		if (isRoot && EXCLUDE_TOP.has(entry.name)) {
			continue;
		}
		// Skip husky internals; only the hook scripts are vendored.
		if (entry.name === "_" && path.basename(src) === ".husky") {
			continue;
		}
		const srcPath = path.join(src, entry.name);
		if (excludeRel?.has(path.relative(relBase, srcPath))) {
			continue;
		}
		const destName = isRoot && entry.name === ".gitignore" ? "_gitignore" : entry.name;
		const destPath = path.join(dest, destName);
		if (entry.isDirectory()) {
			copyDir(srcPath, destPath, false, relBase, excludeRel);
		} else {
			fs.copyFileSync(srcPath, destPath);
		}
	}
}

/** Copy a single root-level file/dir into the template. */
function overlay(name, { renameGitignore = false, excludeRel } = {}) {
	const src = path.join(workspaceRoot, name);
	if (!fs.existsSync(src)) {
		throw new Error(`sync-template: expected root file/dir missing: ${name}`);
	}
	const destName = renameGitignore && name === ".gitignore" ? "_gitignore" : name;
	const dest = path.join(templateDir, destName);
	if (fs.statSync(src).isDirectory()) {
		copyDir(src, dest, false, src, excludeRel);
	} else {
		fs.mkdirSync(path.dirname(dest), { recursive: true });
		fs.copyFileSync(src, dest);
	}
}

/** Synthesize the standalone template package.json. */
function synthesizePackageJson() {
	const sandboxPkg = JSON.parse(fs.readFileSync(path.join(sandboxRoot, "package.json"), "utf8"));
	const oasboxPkg = JSON.parse(fs.readFileSync(path.join(oasboxRoot, "package.json"), "utf8"));

	const pkg = {
		name: sandboxPkg.name,
		private: sandboxPkg.private,
		type: sandboxPkg.type,
		version: sandboxPkg.version,
		description: sandboxPkg.description,
		license: sandboxPkg.license,
		scripts: {
			...sandboxPkg.scripts,
			prepare: "husky",
			"skills:install": "node scripts/install-skills.mjs --force",
			"skills:update": "node scripts/install-skills.mjs --update",
			postinstall: "node scripts/install-skills.mjs",
		},
		"lint-staged": {
			"*.{ts,mjs,js,json,jsonc}": "biome check --write --no-errors-on-unmatched",
		},
		dependencies: { ...sandboxPkg.dependencies },
		devDependencies: {
			...sandboxPkg.devDependencies,
			husky: "^9.1.6",
			"lint-staged": "^15.2.10",
			oasbox: `^${oasboxPkg.version}`,
		},
		pnpm: { onlyBuiltDependencies: ["@biomejs/biome"] },
	};

	fs.writeFileSync(path.join(templateDir, "package.json"), `${JSON.stringify(pkg, null, "\t")}\n`);
}

fs.rmSync(templateDir, { recursive: true, force: true });

// 1. App files from the sandbox package.
copyDir(sandboxRoot, templateDir, true, sandboxRoot, null);

// 2. Root-level project files (they live at the workspace root now).
overlay("biome.json");
overlay(".gitignore", { renameGitignore: true });
overlay(".husky");
// Overwrite the copied root hook with a standalone PM-neutral version.
// The root hook uses `pnpm exec`/`pnpm -r typecheck` — meaningless in a
// standalone scaffold that has no workspace. The standalone version calls
// binaries directly so it works under pnpm, npm, yarn, or bun.
const standaloneHook = `#!/usr/bin/env sh
./node_modules/.bin/lint-staged
./node_modules/.bin/tsc -p tsconfig.json --noEmit
`;
const huskyHookDest = path.join(templateDir, ".husky", "pre-commit");
fs.mkdirSync(path.dirname(huskyHookDest), { recursive: true });
fs.writeFileSync(huskyHookDest, standaloneHook);
fs.chmodSync(huskyHookDest, 0o755);
overlay("README.md");
overlay("AGENTS.md");
overlay("CLAUDE.md");
overlay("LICENSE");
// Only generic references ship in scaffolds (workflow.md, prompts/, arrow-notes.md).
// superpowers/ is the repo's internal design record — excluded from scaffolds.
overlay("docs", {
	excludeRel: new Set(["superpowers"]),
});

// 3. Standalone package.json.
synthesizePackageJson();

// 4. Accumulate framework-primitive canonical hashes so `refresh` can tell an
//    unmodified-but-outdated primitive (safe to auto-update) from a user-edited
//    one. Hashes are appended (never dropped) so every shipped version stays
//    recognizable across releases.
{
	const manifest = loadPrimitivesManifest();
	for (const name of LIBRARY) {
		for (const file of walkFiles(path.join(templateDir, name))) {
			const rel = path.relative(templateDir, file);
			const hash = canonicalHash(fs.readFileSync(file, "utf8"));
			const known = manifest[rel] ?? [];
			if (!known.includes(hash)) known.push(hash);
			manifest[rel] = known;
		}
	}
	fs.writeFileSync(primitivesManifestPath, `${JSON.stringify(manifest, null, "\t")}\n`);
	// Normalize formatting so biome's pre-commit hook never sees a diff.
	execFileSync("pnpm", ["biome", "format", "--write", primitivesManifestPath], {
		stdio: "inherit",
	});
}

console.log(`Synced standalone template/ from ${path.relative(process.cwd(), sandboxRoot) || "."}`);
