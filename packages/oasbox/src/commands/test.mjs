import { run } from "../lib/run.mjs";

/**
 * Run the project's test script.
 * @param {{ runner?: function }} options
 * @returns {number} exit status from the test runner
 */
export function test({ runner = run } = {}) {
	return runner("test");
}

export function registerTest(program) {
	program
		.command("test")
		.description("run the project test suite")
		.action(() => {
			const status = test({ runner: run });
			process.exit(status);
		});
}
