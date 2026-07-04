import { spawnSync } from "node:child_process";
import { detectPM } from "./detect-pm.mjs";

/**
 * Spawn `<pm> run <script> ...args` in cwd, forwarding stdio.
 * @returns {number} the child process exit status (0 on success).
 */
export function run(script, args = [], { cwd = process.cwd() } = {}) {
	const { exec } = detectPM(cwd);
	const [command, ...prefixArgs] = exec;
	const result = spawnSync(command, [...prefixArgs, script, ...args], {
		cwd,
		stdio: "inherit",
		shell: false,
	});
	return result.status ?? 0;
}
