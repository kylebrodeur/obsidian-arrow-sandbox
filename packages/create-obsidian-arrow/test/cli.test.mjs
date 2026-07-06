import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { detectPM } from "../cli/detect-pm.mjs";
import { canonicalHash } from "../cli/hash.mjs";
import { classifyPrimitive } from "../cli/lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, "..");
const entry = path.join(pkgRoot, "index.mjs");
const templateDir = path.join(pkgRoot, "template");

function run(args, opts = {}) {
	return spawnSync("node", [entry, ...args], { encoding: "utf8", ...opts });
}

const tmpDirs = [];
function mktemp(prefix) {
	const d = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
	tmpDirs.push(d);
	return d;
}

before(() => {
	// The template is generated from the sandbox; ensure it exists for these tests.
	if (!fs.existsSync(templateDir)) {
		const sync = spawnSync("node", [path.join(pkgRoot, "scripts", "sync-template.mjs")], {
			encoding: "utf8",
		});
		assert.equal(sync.status, 0, `sync-template failed: ${sync.stderr}`);
	}
});

after(() => {
	for (const d of tmpDirs) {
		fs.rmSync(d, { recursive: true, force: true });
	}
});

test("detectPM: lockfile → package manager", () => {
	const dir = mktemp("coa-pm-");
	fs.writeFileSync(path.join(dir, "yarn.lock"), "");
	assert.equal(detectPM(dir).name, "yarn");

	const dir2 = mktemp("coa-pm2-");
	fs.writeFileSync(path.join(dir2, "pnpm-lock.yaml"), "");
	assert.deepEqual(detectPM(dir2), { name: "pnpm", exec: ["pnpm", "run"] });

	const dir3 = mktemp("coa-pm3-");
	// no lockfile → npm fallback
	assert.equal(detectPM(dir3).name, "npm");
});

test("create <dir> scaffolds a project", () => {
	const parent = mktemp("coa-create-");
	const target = path.join(parent, "my-app");
	const res = run(["create", target]);
	assert.equal(res.status, 0, res.stderr);

	assert.ok(fs.existsSync(path.join(target, "package.json")), "package.json present");
	assert.ok(fs.existsSync(path.join(target, ".gitignore")), ".gitignore restored from _gitignore");
	assert.ok(!fs.existsSync(path.join(target, "_gitignore")), "_gitignore renamed away");
	assert.ok(fs.existsSync(path.join(target, "biome.json")), "biome.json present");

	const pkg = JSON.parse(fs.readFileSync(path.join(target, "package.json"), "utf8"));
	assert.equal(pkg.name, "my-app", "project name = dir basename");

	// Next-steps must be PM-neutral: no bare `pnpm install` as the only path.
	assert.doesNotMatch(res.stdout, /^\s*pnpm install\s*$/m, "no hardcoded `pnpm install`");
});

test("create --json emits a single JSON line", () => {
	const parent = mktemp("coa-createjson-");
	const target = path.join(parent, "j-app");
	const res = run(["create", target, "--json"]);
	assert.equal(res.status, 0, res.stderr);
	const obj = JSON.parse(res.stdout.trim());
	assert.equal(obj.action, "create");
	assert.equal(obj.dir, target);
	assert.ok(Array.isArray(obj.written));
});

test("bare-arg shorthand scaffolds via create", () => {
	const parent = mktemp("coa-bare-");
	const target = path.join(parent, "bare-app");
	const res = run([target]);
	assert.equal(res.status, 0, res.stderr);
	assert.ok(fs.existsSync(path.join(target, "package.json")));
});

test("refresh --dry-run lists managed files and writes nothing", () => {
	// Scaffold first, then mutate a managed file and dry-run refresh.
	const parent = mktemp("coa-refresh-");
	const target = path.join(parent, "app");
	assert.equal(run(["create", target]).status, 0);

	const biomePath = path.join(target, "biome.json");
	fs.writeFileSync(biomePath, "{}\n"); // clobber it

	const res = run(["refresh", target, "--dry-run"]);
	assert.equal(res.status, 0, res.stderr);
	assert.match(res.stdout, /biome\.json/, "lists a managed file");
	assert.match(res.stdout, /dry run/i, "announces dry run");
	// Dry run must not restore the clobbered file.
	assert.equal(fs.readFileSync(biomePath, "utf8"), "{}\n", "nothing written");
});

test("refresh merges lint-staged and pnpm fields when absent from target", () => {
	// Scaffold a project, remove lint-staged and pnpm from its package.json,
	// then refresh and verify they are restored.
	const parent = mktemp("coa-refresh-merge-");
	const target = path.join(parent, "app");
	assert.equal(run(["create", target]).status, 0);

	const pkgPath = path.join(target, "package.json");
	const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));

	// Simulate an old project that doesn't have these fields.
	// Build a new object without those keys.
	const { "lint-staged": _ls, pnpm: _pnpm, ...pkgWithout } = pkg;
	fs.writeFileSync(pkgPath, `${JSON.stringify(pkgWithout, null, "\t")}\n`);

	const before = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
	assert.equal(before["lint-staged"], undefined, "lint-staged absent before refresh");
	assert.equal(before.pnpm, undefined, "pnpm absent before refresh");

	// Refresh (not dry-run) should merge the fields back.
	const res = run(["refresh", target]);
	assert.equal(res.status, 0, res.stderr);

	const after = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
	assert.ok(after["lint-staged"] !== undefined, "lint-staged added by refresh");
	assert.ok(after.pnpm !== undefined, "pnpm added by refresh");
	assert.match(res.stdout, /lint-staged|pnpm/, "refresh output mentions the added fields");
});

test("command is `refresh`, not `update`", () => {
	const help = run(["--help"]);
	assert.match(help.stdout, /refresh/, "help documents refresh");
	assert.doesNotMatch(help.stdout, /\bupdate\b/, "no `update` command in help");

	// `update` is not a registered command → commander errors.
	const legacy = run(["update", "."]);
	assert.notEqual(legacy.status, 0, "`update` is not a valid command");
});

test("refresh delivers missing framework primitives additively, never overwriting user files", () => {
	const parent = mktemp("coa-refresh-lib-");
	const target = path.join(parent, "app");
	assert.equal(run(["create", target]).status, 0);

	// The scaffold ships the Popover primitive; remove it to simulate an older project.
	const popoverDir = path.join(target, "src/components/Popover");
	assert.ok(fs.existsSync(popoverDir), "scaffold ships Popover");
	fs.rmSync(popoverDir, { recursive: true, force: true });

	// A user's own component (never touched) and a customized primitive (never overwritten).
	const userComp = path.join(target, "src/components/MyThing.ts");
	fs.writeFileSync(userComp, "export const MyThing = 1;\n");
	const itemRow = path.join(target, "src/components/ItemRow.ts");
	fs.writeFileSync(itemRow, "// my custom ItemRow\n");

	const res = run(["refresh", target]);
	assert.equal(res.status, 0, res.stderr);

	assert.ok(fs.existsSync(path.join(popoverDir, "Popover.ts")), "missing Popover re-added");
	assert.equal(
		fs.readFileSync(userComp, "utf8"),
		"export const MyThing = 1;\n",
		"user component left untouched"
	);
	assert.equal(
		fs.readFileSync(itemRow, "utf8"),
		"// my custom ItemRow\n",
		"customized primitive not overwritten"
	);
});

test("classifyPrimitive covers add / uptodate / update / skip / force", () => {
	const tpl = "export const X = 2;\n";
	const oldText = "export const X = 1;\n";

	assert.equal(classifyPrimitive({ exists: false, templateText: tpl }), "add");
	assert.equal(classifyPrimitive({ exists: true, localText: tpl, templateText: tpl }), "uptodate");
	// canonical: import-only / whitespace differences still read as up to date
	assert.equal(
		classifyPrimitive({
			exists: true,
			localText: `import { y } from "z";\n${tpl}`,
			templateText: tpl,
		}),
		"uptodate"
	);
	// unmodified but outdated (local hash is a known shipped hash) → update
	assert.equal(
		classifyPrimitive({
			exists: true,
			localText: oldText,
			templateText: tpl,
			knownHashes: [canonicalHash(oldText)],
		}),
		"update"
	);
	// edited (hash unknown) → skip
	assert.equal(
		classifyPrimitive({ exists: true, localText: oldText, templateText: tpl, knownHashes: [] }),
		"skip"
	);
	// edited but forced → update
	assert.equal(
		classifyPrimitive({ exists: true, localText: oldText, templateText: tpl, force: true }),
		"update"
	);
});

test("refresh --force overwrites an edited framework primitive", () => {
	const parent = mktemp("coa-refresh-force-");
	const target = path.join(parent, "app");
	assert.equal(run(["create", target]).status, 0);

	const itemRow = path.join(target, "src/components/ItemRow.ts");
	fs.writeFileSync(itemRow, "// edited by user\n");

	// Without --force the edit is preserved…
	run(["refresh", target]);
	assert.equal(
		fs.readFileSync(itemRow, "utf8"),
		"// edited by user\n",
		"preserved without --force"
	);

	// …with --force it's overwritten from the template.
	const res = run(["refresh", target, "--force"]);
	assert.equal(res.status, 0, res.stderr);
	const after = fs.readFileSync(itemRow, "utf8");
	assert.notEqual(after, "// edited by user\n", "overwritten with --force");
	assert.match(after, /export/, "restored template content");
});
