import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)); // cli/
export const pkgRoot = path.resolve(here, ".."); // packages/create-obsidian-arrow
export const templateDir = path.join(pkgRoot, "template");

// Files/dirs the template owns and `refresh` may overwrite/merge.
//
// src/components/ and stories/ are user-owned and never touched.
// tools/ contains all viewer/router/sandbox infrastructure and IS managed.
// Everything else (public/, index.html, vite.config.ts, tsconfig.json,
// lockfile, .gitignore, port-parity.json, …) is also user-owned.
export const MANAGED = [
	// Tooling
	"scripts",
	"docs",
	".github",
	".husky",
	"biome.json",
	"AGENTS.md",
	"CLAUDE.md",
	// Viewer infrastructure — all managed; src/components/ and stories/ are user-owned
	"tools",
	"src/main.ts",
	"src/utilities.css",
	// Viewer tests
	"test",
];

// Framework primitive components the template ships and maintains. `refresh`
// delivers these **additively** — copied only if missing, never overwriting a
// file you already have — so existing projects can adopt them without hand-copying,
// while your own edits and components are left untouched. (icons.ts is intentionally
// omitted: it's user-extended; adopting a primitive that needs a new glyph may mean
// adding one entry to your icons.ts.)
export const LIBRARY = [
	"src/components/Button",
	"src/components/ListItem",
	"src/components/SearchField",
	"src/components/SectionLabel",
	"src/components/Popover",
	"src/components/EmptyState",
	"src/components/DiffViewer",
	"src/components/ItemRow.ts",
	"src/components/Toggle.ts",
	"src/components/LoadingState.ts",
	"src/components/SettingsPanel.ts",
];

export function fail(message) {
	console.error(`create-obsidian-arrow: ${message}`);
	process.exit(1);
}

export function ensureTemplate() {
	if (!fs.existsSync(templateDir)) {
		fail("template/ is missing — run scripts/sync-template.mjs to build it.");
	}
}

/** Nearest ancestor *above* `dir` that is a git repo, or null. */
export function outerRepoAbove(dir) {
	let current = path.dirname(path.resolve(dir));
	const fsRoot = path.parse(current).root;
	while (current && current !== fsRoot) {
		if (fs.existsSync(path.join(current, ".git"))) {
			return current;
		}
		current = path.dirname(current);
	}
	return null;
}

/** Recursively copy src→dest; returns the list of written file paths (relative
 * to `base`). Honors `dryRun` (records but doesn't write). */
export function copyTree(src, dest, base, written, dryRun) {
	const stat = fs.statSync(src);
	if (stat.isDirectory()) {
		if (!dryRun) {
			fs.mkdirSync(dest, { recursive: true });
		}
		for (const entry of fs.readdirSync(src)) {
			copyTree(path.join(src, entry), path.join(dest, entry), base, written, dryRun);
		}
		return;
	}
	written.push(path.relative(base, dest));
	if (!dryRun) {
		fs.mkdirSync(path.dirname(dest), { recursive: true });
		fs.copyFileSync(src, dest);
	}
}

/** Recursively copy src→dest but **skip files that already exist** (never
 * overwrite). Records added files in `added` and pre-existing ones in `skipped`
 * (both relative to `base`). Honors `dryRun`. Used to deliver framework
 * primitives without clobbering user edits. */
export function copyTreeAdditive(src, dest, base, added, skipped, dryRun) {
	const stat = fs.statSync(src);
	if (stat.isDirectory()) {
		for (const entry of fs.readdirSync(src)) {
			copyTreeAdditive(path.join(src, entry), path.join(dest, entry), base, added, skipped, dryRun);
		}
		return;
	}
	if (fs.existsSync(dest)) {
		skipped.push(path.relative(base, dest));
		return;
	}
	added.push(path.relative(base, dest));
	if (!dryRun) {
		fs.mkdirSync(path.dirname(dest), { recursive: true });
		fs.copyFileSync(src, dest);
	}
}

/** Merge template package.json scripts + missing deps into the target's,
 * preserving name/version/identity and existing dep versions. Returns the
 * list of change descriptions.
 *
 * Also propagates top-level `lint-staged` and `pnpm` fields when absent in
 * the target so refreshed old projects get husky/lint-staged fully wired. */
export function mergePackageJson(targetPkgPath, dryRun) {
	const tpl = JSON.parse(fs.readFileSync(path.join(templateDir, "package.json"), "utf8"));
	const pkg = JSON.parse(fs.readFileSync(targetPkgPath, "utf8"));
	const changes = [];

	pkg.scripts ??= {};
	for (const [name, cmd] of Object.entries(tpl.scripts ?? {})) {
		if (pkg.scripts[name] !== cmd) {
			changes.push(`script ${name}`);
			pkg.scripts[name] = cmd;
		}
	}
	for (const field of ["dependencies", "devDependencies"]) {
		pkg[field] ??= {};
		for (const [name, version] of Object.entries(tpl[field] ?? {})) {
			if (!(name in pkg[field])) {
				changes.push(`${field}: ${name}`);
				pkg[field][name] = version;
			}
		}
	}

	// Propagate top-level lint-staged and pnpm fields when absent (so refreshed
	// old projects get husky/lint-staged fully configured, not just the devDeps).
	for (const field of ["lint-staged", "pnpm"]) {
		if (tpl[field] !== undefined && pkg[field] === undefined) {
			changes.push(field);
			pkg[field] = tpl[field];
		}
	}

	if (changes.length > 0 && !dryRun) {
		fs.writeFileSync(targetPkgPath, `${JSON.stringify(pkg, null, "\t")}\n`);
	}
	return changes;
}
