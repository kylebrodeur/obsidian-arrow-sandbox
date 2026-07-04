export function registerTest(program) {
	program
		.command("test")
		.description("run the project test suite")
		.action(() => {
			console.error("oasbox: test not yet implemented");
			process.exit(1);
		});
}
