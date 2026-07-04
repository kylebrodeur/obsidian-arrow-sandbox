export function registerValidate(program) {
	program
		.command("validate")
		.description("run type-check, lint, and structural checks")
		.action(() => {
			console.error("oasbox: validate not yet implemented");
			process.exit(1);
		});
}
