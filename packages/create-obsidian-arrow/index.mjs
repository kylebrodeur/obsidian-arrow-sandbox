#!/usr/bin/env node
/**
 * create-obsidian-arrow — scaffold or refresh an Obsidian-styled Arrow.js sandbox.
 *
 *   create-obsidian-arrow create <dir>       scaffold a new project into <dir>
 *   create-obsidian-arrow refresh [dir]      refresh an existing project's tooling
 *                                            (default dir: cwd) — preserves your code
 *   create-obsidian-arrow <dir>              bare-arg shorthand for `create <dir>`
 *
 *   pnpm create obsidian-arrow my-app
 *   npx create-obsidian-arrow my-app
 *
 * `create` copies the vendored template/, restores .gitignore (vendored as
 * _gitignore), names the project, and runs `git init`.
 *
 * `refresh` refreshes *managed* files from the template and merges package.json
 * scripts + missing deps. Managed = scripts/, docs/, .github/, .husky/,
 * biome.json, AGENTS.md, CLAUDE.md, tools/, src/main.ts, src/utilities.css,
 * test/. Never touches src/components/, stories/, public/, index.html,
 * vite.config.ts, tsconfig.json, or .gitignore. Use --dry-run first.
 */
import { Command } from "commander";
import { create } from "./cli/create.mjs";
import { refresh } from "./cli/refresh.mjs";

const program = new Command();

program
	.name("create-obsidian-arrow")
	.description("Scaffold or refresh an Obsidian-styled Arrow.js UI sandbox.");

program
	.command("create")
	.argument("<dir>", "directory to scaffold into")
	.description("scaffold a new project into <dir>")
	.option("--json", "emit a single JSON line describing the result")
	.allowExcessArguments(false)
	.action((dir, opts) => create(dir, opts));

program
	.command("refresh")
	.argument("[dir]", "project directory (default: cwd)")
	.description("refresh an existing project's managed tooling")
	.option("--dry-run", "list what would change without writing")
	.option("--force", "overwrite framework primitives even if you've edited them")
	.option("--json", "emit a single JSON line describing the result")
	.allowExcessArguments(false)
	.action((dir, opts) => refresh(dir, opts));

// Bare-arg shorthand: `create-obsidian-arrow my-app` → `create my-app`, so
// `npx create-obsidian-arrow my-app` still works. If the first non-option token
// isn't a known subcommand, prepend `create` at the FRONT so any leading global
// flags (e.g. `--json my-app`) attach to the `create` subcommand rather than the
// (option-less) root program.
const argv = process.argv.slice(2);
const firstToken = argv.find((a) => !a.startsWith("-"));
const knownCommands = new Set(["create", "refresh", "help"]);
if (firstToken && !knownCommands.has(firstToken)) {
	argv.unshift("create");
}
if (argv.length === 0) {
	program.help();
}

program.parse(argv, { from: "user" });
