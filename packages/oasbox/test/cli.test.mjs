import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, "..", "src", "cli.mjs");
const projectCwd = path.join(here, "fixtures", "pnpm");

function runCli(args) {
	return spawnSync(process.execPath, [cli, ...args], {
		cwd: projectCwd,
		encoding: "utf8",
	});
}

test("no args prints help and exits 0", () => {
	const r = runCli([]);
	assert.equal(r.status, 0);
	const out = r.stdout + r.stderr;
	assert.match(out, /oasbox/);
	assert.match(out, /generate/);
});

test("unknown command exits 1", () => {
	const r = runCli(["frobnicate"]);
	assert.equal(r.status, 1);
});

test("generate component stub exits 1 with 'not yet implemented'", () => {
	const r = runCli(["generate", "component", "Foo"]);
	assert.equal(r.status, 1);
	assert.match(r.stderr, /not yet implemented/);
});
