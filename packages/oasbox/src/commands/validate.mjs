import { emit } from "../lib/emit.mjs";
import { run } from "../lib/run.mjs";

const CHECK_SCRIPTS = ["check:css", "check:scope", "check:imports", "typecheck"];

/**
 * Run all project check scripts and return a structured result.
 * @param {{ json?: boolean, runner?: function }} options
 * @returns {{ ok: boolean, checks: { name: string, ok: boolean }[] }}
 */
export function validate({ json = false, runner = run } = {}) {
	const checks = CHECK_SCRIPTS.map((name) => {
		const status = runner(name);
		return { name, ok: status === 0 };
	});
	const ok = checks.every((c) => c.ok);
	return { ok, checks };
}

export function registerValidate(program) {
	program
		.command("validate")
		.description("run type-check, lint, and structural checks")
		.action((_, cmd) => {
			const { json } = cmd.optsWithGlobals();
			const result = validate({ json, runner: run });
			emit(result, { json });
			if (!result.ok) process.exit(1);
		});
}
