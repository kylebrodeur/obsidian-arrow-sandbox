export function registerGenerate(program) {
	const g = program.command("generate").description("scaffold components/views/stories");
	g.command("component <name>")
		.option("--css")
		.action(() => {
			console.error("oasbox: generate component not yet implemented");
			process.exit(1);
		});
	g.command("view <name>")
		.option("--editor")
		.action(() => {
			console.error("oasbox: generate view not yet implemented");
			process.exit(1);
		});
	g.command("story <name>")
		.option("--kind <kind>")
		.action(() => {
			console.error("oasbox: generate story not yet implemented");
			process.exit(1);
		});
}
