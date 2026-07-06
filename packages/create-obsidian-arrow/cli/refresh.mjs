import fs from "node:fs";
import path from "node:path";
import chalk from "chalk";
import { detectPM } from "./detect-pm.mjs";
import {
	LIBRARY,
	MANAGED,
	classifyPrimitive,
	copyTree,
	ensureTemplate,
	fail,
	loadPrimitivesManifest,
	mergePackageJson,
	templateDir,
	walkFiles,
} from "./lib.mjs";

/**
 * Refresh an existing project's *managed* files from the template and merge
 * package.json scripts + missing deps. Preserves user code. `--dry-run` first.
 *
 * Framework primitives (src/components/Popover, Button, …) are delivered
 * content-safely: added if missing, auto-updated when the local copy is unchanged
 * from a version we shipped, and skipped when you've edited them. `--force`
 * overwrites them regardless.
 */
export function refresh(targetArg, opts = {}) {
	ensureTemplate();
	const dryRun = Boolean(opts.dryRun);
	const force = Boolean(opts.force);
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

	// Deliver framework primitives content-safely (see classifyPrimitive).
	const manifest = loadPrimitivesManifest();
	const libAdded = [];
	const libUpdated = [];
	const libSkipped = [];
	for (const name of LIBRARY) {
		for (const srcFile of walkFiles(path.join(templateDir, name))) {
			const rel = path.relative(templateDir, srcFile);
			const dest = path.join(root, rel);
			const exists = fs.existsSync(dest);
			const decision = classifyPrimitive({
				exists,
				localText: exists ? fs.readFileSync(dest, "utf8") : undefined,
				templateText: fs.readFileSync(srcFile, "utf8"),
				knownHashes: manifest[rel],
				force,
			});
			if (decision === "add" || decision === "update") {
				if (!dryRun) {
					fs.mkdirSync(path.dirname(dest), { recursive: true });
					fs.copyFileSync(srcFile, dest);
				}
				(decision === "add" ? libAdded : libUpdated).push(rel);
			} else if (decision === "skip") {
				libSkipped.push(rel);
			}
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
			`${JSON.stringify({
				action: "refresh",
				dir: root,
				written,
				libraryAdded: libAdded,
				libraryUpdated: libUpdated,
				librarySkipped: libSkipped,
				pkgChanges,
			})}\n`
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
	const reportLib = (label, list) => {
		if (list.length === 0) return;
		console.log(`${dryRun ? "Would " : ""}${label} ${list.length} framework primitive file(s):`);
		for (const file of list) console.log(`  ${file}`);
	};
	reportLib(dryRun ? "add" : "Added", libAdded);
	reportLib(dryRun ? "update" : "Updated", libUpdated);
	if (libSkipped.length > 0) {
		console.log(
			`${libSkipped.length} framework primitive file(s) left untouched (you've edited them). Re-run with --force to overwrite:`
		);
		for (const file of libSkipped) console.log(`  ${file}`);
	}
	if (pkgChanges.length > 0) {
		console.log(`package.json: ${dryRun ? "would update" : "updated"} ${pkgChanges.join(", ")}`);
	}
	console.log(
		dryRun
			? "\n(dry run — nothing written.)"
			: `\nFramework primitives (Popover, Button, ListItem, …) are added if missing and auto-updated only when your copy is unchanged from a shipped version; edited ones are preserved (use --force to overwrite). Your own components in src/components/, plus stories/, public/, index.html, vite.config.ts, tsconfig.json, .gitignore, are left alone.\n(tools/, src/main.ts, src/utilities.css, and test/ were refreshed above.)\nIf an added primitive references a missing icon, add it to src/components/icons.ts.\nRun \`${pm.name} install\` then \`${run} check\`. Update skills separately with \`${run} skills:update\`.\n`
	);
}
