#!/usr/bin/env node
import { program } from "commander";
import { registerDev } from "./commands/dev.mjs";
import { registerGenerate } from "./commands/generate.mjs";
import { registerTest } from "./commands/test.mjs";
import { registerValidate } from "./commands/validate.mjs";

program
	.name("oasbox")
	.description("obsidian-arrow in-project CLI")
	.option("--json", "machine-readable output")
	.showHelpAfterError();

registerGenerate(program);
registerValidate(program);
registerTest(program);
registerDev(program);

// No command given → print help and exit 0.
if (process.argv.length <= 2) {
	program.outputHelp();
	process.exit(0);
}

program.parseAsync(process.argv);
