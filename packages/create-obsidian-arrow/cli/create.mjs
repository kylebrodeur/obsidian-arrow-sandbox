import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import chalk from "chalk";
import { copyTree, ensureTemplate, fail, outerRepoAbove, templateDir } from "./lib.mjs";

/**
 * Scaffold a new project into `targetArg`.
 *
 * Copies the vendored template/, restores .gitignore (vendored as _gitignore),
 * names the project after the target dir, and runs `git init`.
 */
export function create(targetArg, opts = {}) {
	ensureTemplate();
	const destRoot = path.resolve(process.cwd(), targetArg);
	const appName = path.basename(destRoot);

	if (fs.existsSync(destRoot) && fs.readdirSync(destRoot).length > 0) {
		fail(`target "${targetArg}" already exists and is not empty (use \`refresh\` to refresh it).`);
	}

	const written = [];
	copyTree(templateDir, destRoot, destRoot, written, false);
	// Restore .gitignore (npm omits .gitignore from packages; vendored as _gitignore).
	const vendoredIgnore = path.join(destRoot, "_gitignore");
	if (fs.existsSync(vendoredIgnore)) {
		fs.renameSync(vendoredIgnore, path.join(destRoot, ".gitignore"));
	}

	// Personalize the project name via targeted replace (keeps Biome formatting).
	const pkgPath = path.join(destRoot, "package.json");
	const renamed = fs
		.readFileSync(pkgPath, "utf8")
		.replace(/("name":\s*)"[^"]*"/, (_m, prefix) => `${prefix}${JSON.stringify(appName)}`);
	fs.writeFileSync(pkgPath, renamed);

	spawnSync("git", ["init", "-q"], { cwd: destRoot, stdio: "ignore" });

	if (opts.json) {
		process.stdout.write(
			`${JSON.stringify({ action: "create", dir: destRoot, written, pkgChanges: [`name: ${appName}`] })}\n`
		);
		return;
	}

	console.log(
		`\n${chalk.green("Scaffolded")} ${chalk.bold(appName)} in ${path.relative(process.cwd(), destRoot) || "."}\n`
	);
	// A fresh scaffold has no lockfile yet — stay package-manager-neutral.
	console.log("Next steps:");
	console.log(chalk.cyan(`  cd ${targetArg}`));
	console.log(`  ${chalk.dim("# install with your package manager (pnpm / npm / bun / yarn)")}`);
	console.log(chalk.cyan("  <pm> install"));
	console.log(
		`  ${chalk.cyan("<pm> run pull-css")}   ${chalk.dim("# extract Obsidian's app.css (macOS auto-detect)")}`
	);
	console.log(chalk.cyan("  <pm> run dev\n"));

	const outer = outerRepoAbove(destRoot);
	if (outer) {
		console.log(chalk.yellow(`Note: this project is nested inside the repo at ${outer}.`));
		console.log("  Bundled skills install scoped to THIS project. To install them at the");
		console.log(`  outer repo instead:  <pm> run skills:install -- --yes --project-dir=${outer}\n`);
	}
}
