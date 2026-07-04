import fs from "node:fs";
import path from "node:path";
import chalk from "chalk";
import { detectPM } from "./detect-pm.mjs";
import { MANAGED, copyTree, ensureTemplate, fail, mergePackageJson, templateDir } from "./lib.mjs";

/**
 * Refresh an existing project's *managed* files from the template and merge
 * package.json scripts + missing deps. Preserves user code. `--dry-run` first.
 */
export function refresh(targetArg, opts = {}) {
	ensureTemplate();
	const dryRun = Boolean(opts.dryRun);
	const root = path.resolve(process.cwd(), targetArg ?? ".");
	if (!fs.existsSync(path.join(root, "package.json"))) {
		fail(`no package.json in ${root} — is this a scaffolded project?`);
	}

	const written = [];
	for (const name of MANAGED) {
		const src = path.join(templateDir, name);
		if (fs.existsSync(src)) {
			copyTree(src, path.join(root, name), root, written, dryRun);
		}
	}
	const pkgChanges = mergePackageJson(path.join(root, "package.json"), dryRun);

	// Create stories/ if missing — user-owned (never overwritten), but must
	// exist before the first story file can be added.
	const storiesDir = path.join(root, "stories");
	const storiesCreated = !fs.existsSync(storiesDir);
	if (storiesCreated && !dryRun) {
		fs.mkdirSync(storiesDir);
	}

	if (opts.json) {
		process.stdout.write(
			`${JSON.stringify({ action: "refresh", dir: root, written, pkgChanges })}\n`
		);
		return;
	}

	const pm = detectPM(root);
	const run = pm.exec.join(" ");
	const verb = dryRun ? "Would refresh" : "Refreshed";
	console.log(
		`${chalk.green(verb)} ${written.length} managed file(s) in ${path.relative(process.cwd(), root) || "."}:`
	);
	for (const file of written) {
		console.log(`  ${file}`);
	}
	if (storiesCreated) {
		console.log(
			`  stories/  ${dryRun ? "(would create empty)" : "(created empty — add your *.stories.ts files here)"}`
		);
	}
	if (pkgChanges.length > 0) {
		console.log(`package.json: ${dryRun ? "would update" : "updated"} ${pkgChanges.join(", ")}`);
	}
	console.log(
		dryRun
			? "\n(dry run — nothing written.)"
			: `\nLeft alone: src/components/, stories/, public/, index.html, vite.config.ts, tsconfig.json, .gitignore.\n(tools/, src/main.ts, src/utilities.css, and test/ were refreshed above.)\nRun \`${pm.name} install\` then \`${run} check\`. Update skills separately with \`${run} skills:update\`.\n`
	);
}
