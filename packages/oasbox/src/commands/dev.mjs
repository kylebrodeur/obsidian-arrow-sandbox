import { run } from "../lib/run.mjs";

/**
 * Start the dev server.
 * @param {{ runner?: function }} options
 * @returns {number} exit status from the dev process
 */
export function dev({ runner = run } = {}) {
	return runner("dev");
}

export function registerDev(program) {
	program
		.command("dev")
		.description("start the dev server")
		.action(() => {
			const status = dev({ runner: run });
			process.exit(status);
		});
}
