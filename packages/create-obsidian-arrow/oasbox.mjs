#!/usr/bin/env node
/**
 * oasbox — project CLI for obsidian-arrow-sandbox projects.
 *
 * Run from inside a scaffolded project directory:
 *
 *   oasbox dev
 *   oasbox check
 *   oasbox check:css | check:scope | check:imports
 *   oasbox create component <name> [--css]
 *   oasbox create view <name> [--editor]
 *   oasbox port:css
 *   oasbox skills:update
 *
 * All commands delegate to the project's pnpm scripts so the behavior
 * is always identical to `pnpm run <script>`. Use oasbox for human and
 * agent workflows where pnpm command discovery is inconvenient.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function fail(msg) {
	console.error(`oasbox: ${msg}`);
	process.exit(1);
}

/** Spawn a pnpm script in cwd and forward stdio. Exits with the child's code. */
function pnpm(script, extraArgs = []) {
	const result = spawnSync("pnpm", ["run", script, ...extraArgs], {
		cwd: process.cwd(),
		stdio: "inherit",
		shell: false,
	});
	if (result.error) fail(`could not spawn pnpm: ${result.error.message}`);
	process.exit(result.status ?? 0);
}

// Require an oasbox project at cwd.
if (!fs.existsSync(path.join(process.cwd(), "package.json"))) {
	fail("no package.json found — run oasbox from inside a scaffolded project directory.");
}

const [cmd, ...rest] = process.argv.slice(2);

switch (cmd) {
	case "dev":
		pnpm("dev");
		break;

	case "check":
		pnpm("check");
		break;

	case "check:css":
		pnpm("check:css");
		break;

	case "check:scope":
		pnpm("check:scope");
		break;

	case "check:imports":
		pnpm("check:imports");
		break;

	case "create": {
		const [kind, name, ...flags] = rest;
		if (!kind || !name) fail("usage: oasbox create component|view <name> [flags]");
		if (kind !== "component" && kind !== "view") {
			fail(`unknown kind "${kind}" — expected "component" or "view"`);
		}
		// `--` so pnpm forwards flags (e.g. --editor, --css) to the script.
		pnpm(`create:${kind}`, ["--", name, ...flags]);
		break;
	}

	case "port:css":
		pnpm("port:css");
		break;

	case "skills:update":
		pnpm("skills:update");
		break;

	default: {
		if (cmd) console.error(`oasbox: unknown command "${cmd}"\n`);
		console.log(`oasbox — obsidian-arrow-sandbox project CLI

Usage:
  oasbox dev                       Start the dev server
  oasbox check                     Type-check + lint (biome + tsc)
  oasbox check:css                 Find CSS files with no importers
  oasbox check:scope               Find ancestor classes never applied in templates
  oasbox check:imports             Find cross-view import boundary violations
  oasbox create component <name> [--css]     Scaffold a new component
  oasbox create view <name> [--editor]       Scaffold a new view (readable-width)
  oasbox port:css                  Export prefixed CSS for the plugin
  oasbox skills:update             Update installed agent skills in place

Run from inside a scaffolded project directory.
Equivalent to \`pnpm run <script>\` for each command.`);
		process.exit(cmd ? 1 : 0);
	}
}
