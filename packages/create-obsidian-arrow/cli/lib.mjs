import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalHash } from "./hash.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)); // cli/
export const pkgRoot = path.resolve(here, ".."); // packages/create-obsidian-arrow
export const templateDir = path.join(pkgRoot, "template");

// Canonical hashes of every framework-primitive version ever shipped, keyed by
// project-relative path → [hash, …]. Built + accumulated by sync-template.mjs so
// refresh can tell an unmodified-but-outdated primitive (safe to auto-update)
// from one the user edited. See cli/hash.mjs.
export const primitivesManifestPath = path.join(here, "primitives-hashes.json");

export function loadPrimitivesManifest() {
	try {
		return JSON.parse(fs.readFileSync(primitivesManifestPath, "utf8"));
	} catch {
		return {};
	}
}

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
// while your own edits and components are left untouched.
//
// icons.ts is included here: it's needed by every other primitive, so it must
// be seeded if missing. Because users are expected to ADD entries to it (never
// remove), the content hash will always diverge after the first customization —
// which means the classifier will mark it as user-modified and preserve it on
// all future refreshes. Use `--force` to reset it to the shipped version.
export const LIBRARY = [
	"src/components/icons.ts",
	"src/components/Button",
	"src/components/ListItem",
	"src/components/SearchField",
	"src/components/SectionLabel",
	"src/components/Popover",
	"src/components/FilterInput",
	"src/components/Tab",
	"src/components/TabBar",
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

/** List every file under `abs` (a file or directory) as absolute paths. */
export function walkFiles(abs) {
	if (!fs.existsSync(abs)) return [];
	const stat = fs.statSync(abs);
	if (!stat.isDirectory()) return [abs];
	const out = [];
	for (const entry of fs.readdirSync(abs)) {
		out.push(...walkFiles(path.join(abs, entry)));
	}
	return out;
}

/**
 * Decide what refresh should do with one framework-primitive file.
 *   - not present            → "add"      (deliver it)
 *   - canonically identical  → "uptodate" (nothing to do)
 *   - `force`                → "update"   (overwrite regardless)
 *   - local hash is a known shipped hash → "update" (unmodified but outdated)
 *   - otherwise              → "skip"     (user-modified — preserve)
 *
 * @param {{ exists: boolean, localText?: string, templateText: string,
 *           knownHashes?: string[], force?: boolean }} args
 * @returns {"add"|"uptodate"|"update"|"skip"}
 */
export function classifyPrimitive({ exists, localText, templateText, knownHashes, force }) {
	if (!exists) return "add";
	const local = canonicalHash(localText ?? "");
	if (local === canonicalHash(templateText)) return "uptodate";
	if (force) return "update";
	if ((knownHashes ?? []).includes(local)) return "update";
	return "skip";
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
