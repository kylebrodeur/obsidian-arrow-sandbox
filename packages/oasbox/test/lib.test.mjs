import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { detectPM } from "../src/lib/detect-pm.mjs";
import { emit } from "../src/lib/emit.mjs";
import { resolveProjectRoot } from "../src/lib/project.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtures = path.join(here, "fixtures");

test("detectPM reads each fixture lockfile to the correct name", () => {
	assert.equal(detectPM(path.join(fixtures, "pnpm")).name, "pnpm");
	assert.equal(detectPM(path.join(fixtures, "bun")).name, "bun");
	assert.equal(detectPM(path.join(fixtures, "yarn")).name, "yarn");
	assert.equal(detectPM(path.join(fixtures, "npm")).name, "npm");
});

test("detectPM falls back to npm when no lockfile is present", () => {
	assert.equal(detectPM(path.join(fixtures, "none")).name, "npm");
});

test("detectPM exec prefixes match the run contract", () => {
	assert.deepEqual(detectPM(path.join(fixtures, "pnpm")).exec, ["pnpm", "run"]);
	assert.deepEqual(detectPM(path.join(fixtures, "yarn")).exec, ["yarn"]);
	assert.deepEqual(detectPM(path.join(fixtures, "npm")).exec, ["npm", "run"]);
	assert.deepEqual(detectPM(path.join(fixtures, "bun")).exec, ["bun", "run"]);
});

test("resolveProjectRoot finds package.json upward from a nested dir", () => {
	const root = resolveProjectRoot(path.join(fixtures, "pnpm"));
	assert.equal(root, path.join(fixtures, "pnpm"));
});

const tmpDirs = [];
after(() => {
	for (const dir of tmpDirs) fs.rmSync(dir, { recursive: true, force: true });
});

test("resolveProjectRoot throws when no package.json exists upward", () => {
	// A temp dir under the OS root; the fs root has no package.json.
	const base = fs.mkdtempSync(path.join(os.tmpdir(), "oasbox-noproj-"));
	tmpDirs.push(base);
	const nested = path.join(base, "a", "b");
	fs.mkdirSync(nested, { recursive: true });
	assert.throws(() => resolveProjectRoot(nested), {
		message: "not inside a project (no package.json found)",
	});
});

test("emit with {json:true} writes parseable JSON", () => {
	const chunks = [];
	const orig = process.stdout.write;
	process.stdout.write = (chunk) => {
		chunks.push(chunk);
		return true;
	};
	try {
		emit({ created: ["a.ts"] }, { json: true });
	} finally {
		process.stdout.write = orig;
	}
	const out = chunks.join("");
	const parsed = JSON.parse(out);
	assert.deepEqual(parsed, { created: ["a.ts"] });
});

test("emit with {json:false} writes non-JSON text (does not start with '{')", () => {
	const chunks = [];
	const orig = process.stdout.write;
	process.stdout.write = (chunk) => {
		chunks.push(chunk);
		return true;
	};
	try {
		emit({ created: ["a.ts"] }, { json: false });
	} finally {
		process.stdout.write = orig;
	}
	const out = chunks.join("");
	assert.ok(!out.startsWith("{"), `expected non-JSON, got: ${out}`);
	assert.throws(() => JSON.parse(out));
});
