import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

/**
 * Smoke tests for the oasbox CLI bin.
 * These run the script directly via Node — no npm install required.
 * The CWD is the sandbox root (which has a package.json), satisfying the
 * "must be inside a scaffolded project" guard.
 */

const oasbox = path.resolve(
	path.dirname(fileURLToPath(import.meta.url)),
	"../../create-obsidian-arrow/oasbox.mjs"
);
const sandboxRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function run(args) {
	return spawnSync("node", [oasbox, ...args], {
		cwd: sandboxRoot,
		encoding: "utf8",
	});
}

test("oasbox: no args exits 0 and prints usage", () => {
	const result = run([]);
	assert.equal(result.status, 0, `expected exit 0, got ${result.status}\nstderr: ${result.stderr}`);
	assert.ok(result.stdout.includes("oasbox"), "usage should start with oasbox");
	assert.ok(result.stdout.includes("dev"), "usage should list dev command");
	assert.ok(result.stdout.includes("check:css"), "usage should list check:css command");
	assert.ok(result.stdout.includes("create component"), "usage should list create component");
});

test("oasbox: unknown command exits 1", () => {
	const result = run(["not-a-real-command"]);
	assert.equal(result.status, 1, `expected exit 1, got ${result.status}`);
});

test("oasbox: create with no kind/name exits 1", () => {
	const result = run(["create"]);
	assert.equal(result.status, 1, `expected exit 1, got ${result.status}`);
	assert.ok(
		result.stderr.includes("usage") || result.stderr.includes("oasbox"),
		"should print an error message"
	);
});

test("oasbox: create with invalid kind exits 1", () => {
	const result = run(["create", "widget", "MyThing"]);
	assert.equal(result.status, 1, `expected exit 1, got ${result.status}`);
	assert.ok(
		result.stderr.includes("component") || result.stderr.includes("view"),
		'error should mention "component" or "view"'
	);
});

test("oasbox: bin file has shebang", () => {
	const content = fs.readFileSync(oasbox, "utf8");
	assert.ok(
		content.startsWith("#!/usr/bin/env node"),
		"oasbox.mjs must start with #!/usr/bin/env node shebang"
	);
});
