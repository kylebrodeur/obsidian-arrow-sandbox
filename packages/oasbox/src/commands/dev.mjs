export function registerDev(program) {
	program
		.command("dev")
		.description("start the dev server")
		.action(() => {
			console.error("oasbox: dev not yet implemented");
			process.exit(1);
		});
}
