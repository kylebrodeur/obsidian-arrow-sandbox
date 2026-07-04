import fs from "node:fs";
import path from "node:path";
import { emit } from "../lib/emit.mjs";
import { resolveProjectRoot } from "../lib/project.mjs";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Write a file, refusing to overwrite an existing one.
 * @param {string} absPath
 * @param {string} content
 */
function writeNew(absPath, content) {
	if (fs.existsSync(absPath)) {
		throw new Error(`already exists: ${absPath}`);
	}
	fs.mkdirSync(path.dirname(absPath), { recursive: true });
	fs.writeFileSync(absPath, content);
}

/**
 * Convert a PascalCase or camelCase name to kebab-case.
 * e.g. "MyComponent" → "my-component"
 */
function toKebab(name) {
	return name.replace(/([A-Z])/g, (m, l, i) => (i ? "-" : "") + l.toLowerCase()).replace(/^-/, "");
}

// ---------------------------------------------------------------------------
// Component generator
// ---------------------------------------------------------------------------

/**
 * Generate a component scaffold.
 *
 * @param {string} root       - absolute project root
 * @param {string} name       - component name (PascalCase)
 * @param {{ css?: boolean }} opts
 * @returns {{ created: string[] }}
 */
export function generateComponent(root, name, opts = {}) {
	const withCss = Boolean(opts.css);

	const srcDir = path.join(root, "src", "components", name);
	const tsAbs = path.join(srcDir, `${name}.ts`);
	const cssAbs = withCss ? path.join(srcDir, `${name}.css`) : null;
	const storyAbs = path.join(root, "stories", "components", `${name}.stories.ts`);

	// Check for existing files before writing any
	if (fs.existsSync(tsAbs)) {
		throw new Error(`already exists: ${tsAbs}`);
	}
	if (storyAbs && fs.existsSync(storyAbs)) {
		throw new Error(`already exists: ${storyAbs}`);
	}

	const cssImport = withCss ? `import "./${name}.css";\n` : "";
	const tsContent = `${cssImport}import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";

export function ${name}(): ArrowExpression {
\treturn html\`<div class="${toKebab(name)}">TODO</div>\`;
}
`;

	const componentImport = `../../src/components/${name}/${name}`;
	const storyContent = `import { ${name} } from "${componentImport}";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
\tdescription: "TODO: describe ${name}.",
\tstatus: "draft",
\tvariants: {
\t\tdefault: () => ${name}(),
\t},
});
`;

	const created = [];

	writeNew(tsAbs, tsContent);
	created.push(`src/components/${name}/${name}.ts`);

	if (cssAbs) {
		writeNew(cssAbs, `/* ${name} styles */\n`);
		created.push(`src/components/${name}/${name}.css`);
	}

	writeNew(storyAbs, storyContent);
	created.push(`stories/components/${name}.stories.ts`);

	return { created };
}

// ---------------------------------------------------------------------------
// View generator
// ---------------------------------------------------------------------------

/**
 * Generate a view scaffold.
 *
 * @param {string} root       - absolute project root
 * @param {string} name       - view name (PascalCase)
 * @param {{ editor?: boolean }} opts
 * @returns {{ created: string[] }}
 */
export function generateView(root, name, opts = {}) {
	const isEditor = Boolean(opts.editor);

	const viewDir = path.join(root, "src", "views", name);
	const tsAbs = path.join(viewDir, `${name}.ts`);
	const cssAbs = path.join(viewDir, `${name}.css`);
	const stateAbs = path.join(viewDir, "state.ts");
	const storyAbs = path.join(root, "stories", "views", `${name}.stories.ts`);

	// Check for existing files before writing any
	if (fs.existsSync(tsAbs)) {
		throw new Error(`already exists: ${tsAbs}`);
	}

	// Settings-block stub indented for a given base tab depth
	const settingsBlock = (baseTabs) => {
		const p = "\t".repeat(baseTabs);
		return [
			`${p}<div class="oas-settings">`,
			`${p}\t<div class="setting-item setting-item-heading">`,
			`${p}\t\t<div class="setting-item-info">`,
			`${p}\t\t\t<div class="setting-item-name">${name}</div>`,
			`${p}\t\t</div>`,
			`${p}\t</div>`,
			`${p}</div>`,
		].join("\n");
	};

	const inner = isEditor
		? `\t\t<div class="oas-readable-width">\n${settingsBlock(3)}\n\t\t</div>`
		: settingsBlock(2);

	const tsContent = `import "./${name}.css";
import { component, html } from "@arrow-js/core";
import type { ArrowTemplate } from "@arrow-js/core";

export const ${name} = component((): ArrowTemplate => {
\treturn html\`
${inner}
\t\`;
});
`;

	const cssContent = `/* ${name} layout and chrome */\n`;

	const stateContent = `import { reactive } from "@arrow-js/core";

export const state = reactive({
\t// TODO: add view state
});
`;

	const surfaceLine = isEditor ? '\tsurface: "editor",\n' : '\tsurface: "panel",\n';
	const storyContent = `import { ${name} } from "../../src/views/${name}/${name}";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
\tkind: "view",
${surfaceLine}\tdescription: "TODO: describe ${name}.",
\tstatus: "draft",
\tvariants: {
\t\tdefault: () => ${name}(),
\t},
});
`;

	const created = [];

	writeNew(tsAbs, tsContent);
	created.push(`src/views/${name}/${name}.ts`);

	writeNew(cssAbs, cssContent);
	created.push(`src/views/${name}/${name}.css`);

	writeNew(stateAbs, stateContent);
	created.push(`src/views/${name}/state.ts`);

	writeNew(storyAbs, storyContent);
	created.push(`stories/views/${name}.stories.ts`);

	return { created };
}

// ---------------------------------------------------------------------------
// Story generator
// ---------------------------------------------------------------------------

/**
 * Generate a story file only (for an existing component/view).
 *
 * @param {string} root       - absolute project root
 * @param {string} name       - component/view name (PascalCase)
 * @param {{ kind?: "view"|"component" }} opts
 * @returns {{ created: string[] }}
 */
export function generateStory(root, name, opts = {}) {
	const kind = opts.kind === "view" ? "view" : "component";

	let storyAbs;
	let componentImport;
	let kindLine;
	let surfaceLine;

	if (kind === "view") {
		storyAbs = path.join(root, "stories", "views", `${name}.stories.ts`);
		componentImport = `../../src/views/${name}/${name}`;
		kindLine = '\tkind: "view",\n';
		surfaceLine = '\tsurface: "panel",\n';
	} else {
		storyAbs = path.join(root, "stories", "components", `${name}.stories.ts`);
		componentImport = `../../src/components/${name}/${name}`;
		kindLine = "";
		surfaceLine = "";
	}

	if (fs.existsSync(storyAbs)) {
		throw new Error(`already exists: ${storyAbs}`);
	}

	const storyContent = `import { ${name} } from "${componentImport}";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
${kindLine}${surfaceLine}\tdescription: "TODO: describe ${name}.",
\tstatus: "draft",
\tvariants: {
\t\tdefault: () => ${name}(),
\t},
});
`;

	writeNew(storyAbs, storyContent);

	const relPath =
		kind === "view" ? `stories/views/${name}.stories.ts` : `stories/components/${name}.stories.ts`;

	return { created: [relPath] };
}

// ---------------------------------------------------------------------------
// CLI registration
// ---------------------------------------------------------------------------

export function registerGenerate(program) {
	const g = program.command("generate").description("scaffold components/views/stories");

	g.command("component <name>")
		.description("generate a component scaffold")
		.option("--css", "add a CSS file")
		.action((name, opts, cmd) => {
			const json = cmd.optsWithGlobals().json;
			try {
				const root = resolveProjectRoot();
				const result = generateComponent(root, name, opts);
				emit(result, { json });
			} catch (err) {
				emit({ errors: [err.message] }, { json });
				process.exit(1);
			}
		});

	g.command("view <name>")
		.description("generate a view scaffold")
		.option("--editor", "wrap body in oas-readable-width for editor surface")
		.action((name, opts, cmd) => {
			const json = cmd.optsWithGlobals().json;
			try {
				const root = resolveProjectRoot();
				const result = generateView(root, name, opts);
				emit(result, { json });
			} catch (err) {
				emit({ errors: [err.message] }, { json });
				process.exit(1);
			}
		});

	g.command("story <name>")
		.description("generate a story file for an existing component or view")
		.option("--kind <kind>", "story kind: view or component (default: component)")
		.action((name, opts, cmd) => {
			const json = cmd.optsWithGlobals().json;
			try {
				const root = resolveProjectRoot();
				const result = generateStory(root, name, opts);
				emit(result, { json });
			} catch (err) {
				emit({ errors: [err.message] }, { json });
				process.exit(1);
			}
		});
}
