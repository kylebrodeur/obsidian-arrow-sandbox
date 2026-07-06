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
 * Supports view-scoped components via `Parent/Child` syntax:
 *   "Foo"              → src/components/Foo/Foo.ts  (always a folder)
 *   "ChatView/Composer" → src/views/ChatView/Composer.ts  (flat by default)
 *   "ChatView/Widget --css" → src/views/ChatView/Widget/Widget.ts + .css
 *
 * @param {string} root       - absolute project root
 * @param {string} name       - component name, optionally "ParentView/Child"
 * @param {{ css?: boolean }} opts
 * @returns {{ created: string[] }}
 */
export function generateComponent(root, name, opts = {}) {
	const withCss = Boolean(opts.css);

	// Detect view-scoped "Parent/Child" syntax
	const slashIdx = name.indexOf("/");
	if (slashIdx !== -1) {
		return generateViewScopedComponent(root, name, withCss);
	}

	const srcDir = path.join(root, "src", "components", name);
	const tsAbs = path.join(srcDir, `${name}.ts`);
	const cssAbs = withCss ? path.join(srcDir, `${name}.css`) : null;
	const storyAbs = path.join(root, "stories", "components", `${name}.stories.ts`);

	// Check for existing files before writing any
	if (fs.existsSync(tsAbs)) {
		throw new Error(`already exists: ${tsAbs}`);
	}
	if (fs.existsSync(storyAbs)) {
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

/**
 * Generate a view-scoped component scaffold.
 * `fullName` is "ParentView/ComponentName".
 *
 * Flat by default (no folder); --css adds a folder with a CSS file.
 * Story lands at stories/views/<Parent>/<Component>.stories.ts.
 *
 * @param {string} root
 * @param {string} fullName  - e.g. "ChatView/Composer"
 * @param {boolean} withCss
 * @returns {{ created: string[] }}
 */
function generateViewScopedComponent(root, fullName, withCss) {
	const parts = fullName.split("/");
	const componentName = parts[parts.length - 1];
	const parentView = parts.slice(0, -1).join("/");

	const viewDir = path.join(root, "src", "views", parentView);

	// Flat (no folder) by default; folder only when --css
	let srcDir;
	let tsAbs;
	let cssAbs;

	if (withCss) {
		srcDir = path.join(viewDir, componentName);
		tsAbs = path.join(srcDir, `${componentName}.ts`);
		cssAbs = path.join(srcDir, `${componentName}.css`);
	} else {
		srcDir = viewDir;
		tsAbs = path.join(viewDir, `${componentName}.ts`);
		cssAbs = null;
	}

	// Story is at stories/views/<parentView>/<componentName>.stories.ts
	// That's 3 levels deep (stories/views/Parent/), so prefix is ../../../
	const storyAbs = path.join(root, "stories", "views", parentView, `${componentName}.stories.ts`);

	if (fs.existsSync(tsAbs)) {
		throw new Error(`already exists: ${tsAbs}`);
	}
	if (fs.existsSync(storyAbs)) {
		throw new Error(`already exists: ${storyAbs}`);
	}

	const cssImport = withCss ? `import "./${componentName}.css";\n` : "";
	const tsContent = `${cssImport}import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";

export function ${componentName}(): ArrowExpression {
\treturn html\`<div class="${toKebab(componentName)}">TODO</div>\`;
}
`;

	// stories/views/Parent/ is 3 dirs deep → ../../../ to reach root
	const componentImport = `../../../src/views/${parentView}/${componentName}`;
	const storyContent = `import { ${componentName} } from "${componentImport}";
import { defineStories } from "../../../tools/viewer/stories";

export default defineStories({
\tkind: "component",
\tdescription: "TODO: describe ${componentName}.",
\tstatus: "draft",
\tvariants: {
\t\tdefault: () => ${componentName}(),
\t},
});
`;

	const created = [];

	if (withCss) {
		fs.mkdirSync(srcDir, { recursive: true });
	} else {
		fs.mkdirSync(viewDir, { recursive: true });
	}

	writeNew(tsAbs, tsContent);
	if (withCss) {
		created.push(`src/views/${parentView}/${componentName}/${componentName}.ts`);
	} else {
		created.push(`src/views/${parentView}/${componentName}.ts`);
	}

	if (cssAbs) {
		writeNew(cssAbs, `/* ${componentName} styles */\n`);
		created.push(`src/views/${parentView}/${componentName}/${componentName}.css`);
	}

	fs.mkdirSync(path.dirname(storyAbs), { recursive: true });
	writeNew(storyAbs, storyContent);
	created.push(`stories/views/${parentView}/${componentName}.stories.ts`);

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
	// `readableWidth` (--editor) is fill + a readable-width content cap; `fill`
	// is fill without the cap. If both flags are passed, the capped variant wins.
	const isEditor = Boolean(opts.editor);
	const isFill = Boolean(opts.fill) && !isEditor;

	const viewDir = path.join(root, "src", "views", name);
	const tsAbs = path.join(viewDir, `${name}.ts`);
	const cssAbs = path.join(viewDir, `${name}.css`);
	const stateAbs = path.join(viewDir, "state.ts");
	const storyAbs = path.join(root, "stories", "views", `${name}.stories.ts`);

	// Check for existing files before writing any
	if (fs.existsSync(tsAbs)) {
		throw new Error(`already exists: ${tsAbs}`);
	}

	// Body content. For --editor (readableWidth) the body content is capped at
	// readable line width via oas-readable-width, mirroring Obsidian's readable
	// line length; the header and footer stay full-bleed. Plain/--fill views
	// let the body span the full width.
	const bodyInner = isEditor
		? [
				'\t\t\t\t<div class="oas-readable-width">',
				"\t\t\t\t\tBody — scrolls when it overflows.",
				"\t\t\t\t</div>",
			].join("\n")
		: "\t\t\t\tBody — scrolls when it overflows.";

	// Every view is born with the portable oas-shell-view: a header pinned to
	// the top, a body that fills the space between and scrolls, and a footer
	// pinned to the bottom that grows to fit its contents. Delete the header or
	// footer zone if the view does not need it.
	const tsContent = `import "./${name}.css";
import { component, html } from "@arrow-js/core";
import type { ArrowTemplate } from "@arrow-js/core";

export const ${name} = component((): ArrowTemplate => {
\treturn html\`
\t\t<div class="oas-shell-view">
\t\t\t<div class="oas-shell-view-header oas-flex oas-items-center oas-px-3">
\t\t\t\t<span class="oas-font-medium">${name}</span>
\t\t\t</div>
\t\t\t<div class="oas-shell-view-body oas-px-3 oas-py-2">
${bodyInner}
\t\t\t</div>
\t\t\t<div class="oas-shell-view-footer oas-flex oas-items-center oas-px-3">
\t\t\t\tFooter — pins to bottom, grows to fit its contents.
\t\t\t</div>
\t\t</div>
\t\`;
});
`;

	const cssContent = `/* ${name} layout and chrome */\n`;

	const stateContent = `import { reactive } from "@arrow-js/core";

export const state = reactive({
\t// TODO: add view state
});
`;

	const widthLine = isFill ? "\tfill: true,\n" : isEditor ? "\treadableWidth: true,\n" : "";
	const storyContent = `import { ${name} } from "../../src/views/${name}/${name}";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
\tkind: "view",
${widthLine}\tdescription: "TODO: describe ${name}.",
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
// Popover generator — a fully-wired Button + Popover consumer
// ---------------------------------------------------------------------------

/**
 * Per-variant pieces for the popover scaffold: sample data, reactive state,
 * trigger label, popover width, and the `variant: {…}` block.
 */
function popoverVariantParts(variant) {
	switch (variant) {
		case "list":
			return {
				data: 'const ITEMS = ["First", "Second", "Third"];',
				state: "{ open: false, selected: ITEMS[0] }",
				label: "() => s.selected",
				width: "220px",
				block: [
					'kind: "list",',
					"items: () => ITEMS,",
					"key: (i) => i,",
					"label: (i) => i,",
					"selected: (i) => i === s.selected,",
					"onSelect: (i) => {",
					"\ts.selected = i;",
					"\ts.open = false;",
					"},",
				],
			};
		case "grouped":
			return {
				data: 'const GROUPS = [\n\t{ label: "Group A", items: ["First", "Second"] },\n\t{ label: "Group B", items: ["Third"] },\n];',
				state: '{ open: false, selected: "First" }',
				label: "() => s.selected",
				width: "240px",
				block: [
					'kind: "grouped",',
					"groups: () => GROUPS,",
					"key: (i) => i,",
					"label: (i) => i,",
					"selected: (i) => i === s.selected,",
					"onSelect: (i) => {",
					"\ts.selected = i;",
					"\ts.open = false;",
					"},",
				],
			};
		case "action":
			return {
				data: "",
				state: "{ open: false }",
				label: '"Options"',
				width: "220px",
				block: [
					'kind: "action",',
					// eslint-disable-next-line -- literal html template in generated output
					'body: html`<div class="oas-p-3 oas-text-sm oas-text-muted">Replace with your action body — a Toggle, info rows, or a confirm prompt.</div>`,',
				],
			};
		default: // filterable
			return {
				data: 'const ITEMS = ["First", "Second", "Third"];',
				state: '{ open: false, query: "", selected: ITEMS[0] }',
				label: "() => s.selected",
				width: "260px",
				block: [
					'kind: "filterable",',
					"items: () => ITEMS,",
					"filter: () => s.query,",
					"onFilter: (q) => {",
					"\ts.query = q;",
					"},",
					"key: (i) => i,",
					"label: (i) => i,",
					'select: "single",',
					"selected: (i) => i === s.selected,",
					"onSelect: (i) => {",
					"\ts.selected = i;",
					"\ts.open = false;",
					"},",
					'placeholder: "Search…",',
				],
			};
	}
}

/**
 * Generate a fully-wired popover: a trigger `Button` that opens a `Popover`,
 * managing open state internally. Encodes the correct Arrow patterns (trigger
 * element in a plain closure, `e.target.closest`, the shared positioning/dismiss
 * controller). Flat single file — it composes primitives and needs no own CSS.
 *
 * @param {string} root
 * @param {string} name
 * @param {{ variant?: "list"|"filterable"|"grouped"|"action" }} opts
 * @returns {{ created: string[] }}
 */
export function generatePopover(root, name, opts = {}) {
	const variant = ["list", "filterable", "grouped", "action"].includes(opts.variant)
		? opts.variant
		: "filterable";
	const parts = popoverVariantParts(variant);

	const tsAbs = path.join(root, "src", "components", `${name}.ts`);
	const storyAbs = path.join(root, "stories", "components", `${name}.stories.ts`);
	if (fs.existsSync(tsAbs)) throw new Error(`already exists: ${tsAbs}`);
	if (fs.existsSync(storyAbs)) throw new Error(`already exists: ${storyAbs}`);

	// Indent the variant block to sit inside `variant: { … }` (5 tabs).
	const variantBlock = parts.block.map((line) => `\t\t\t\t\t${line}`).join("\n");
	const dataLine = parts.data ? `\n${parts.data}\n` : "\n";

	const tsContent = `import { html, reactive } from "@arrow-js/core";
import type { ArrowTemplate } from "@arrow-js/core";
import { Button } from "./Button/Button";
import { Popover } from "./Popover/Popover";
${dataLine}
/**
 * ${name} — a Button that opens a ${variant} Popover, managing its own open state.
 *
 * Arrow wiring (see docs/arrow-notes.md): the trigger element lives in a plain
 * closure (\`anchor\`), never in reactive() — a reactive proxy would break the DOM
 * node. Resolve it with e.target.closest("button"). The Popover handles positioning
 * + dismiss via the shared controller (nextTick, always-mounted).
 */
export function ${name}(): ArrowTemplate {
\tconst s = reactive(${parts.state});
\tlet anchor: HTMLElement | null = null;
\treturn html\`<span class="oas-inline-flex">
\t\t\${Button({
\t\t\tlabel: ${parts.label},
\t\t\ttrailingIcon: "chevron-down",
\t\t\tvariant: "ghost",
\t\t\tonClick: (e) => {
\t\t\t\tanchor = (e.target as HTMLElement).closest("button");
\t\t\t\ts.open = !s.open;
\t\t\t},
\t\t})}
\t\t\${Popover({
\t\t\tisOpen: () => s.open,
\t\t\tonDismiss: () => {
\t\t\t\ts.open = false;
\t\t\t},
\t\t\tposition: { mode: "anchor", anchor: () => anchor, placement: "bottom", align: "start" },
\t\t\theader: "${name}",
\t\t\twidth: "${parts.width}",
\t\t\tvariant: {
${variantBlock}
\t\t\t},
\t\t})}
\t</span>\`;
}
`;

	const storyContent = `import { ${name} } from "../../src/components/${name}";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
\ttitle: "Popover / ${name}",
\tdescription: "TODO: describe ${name} — a Button that opens a ${variant} Popover.",
\tstatus: "draft",
\tvariants: {
\t\tdefault: {
\t\t\trender: () => ${name}(),
\t\t\tnotes: "Click the trigger to open; pick an item, or click-outside / Esc to close.",
\t\t},
\t},
});
`;

	writeNew(tsAbs, tsContent);
	writeNew(storyAbs, storyContent);
	return { created: [`src/components/${name}.ts`, `stories/components/${name}.stories.ts`] };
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

	if (kind === "view") {
		storyAbs = path.join(root, "stories", "views", `${name}.stories.ts`);
		componentImport = `../../src/views/${name}/${name}`;
		kindLine = '\tkind: "view",\n';
	} else {
		storyAbs = path.join(root, "stories", "components", `${name}.stories.ts`);
		componentImport = `../../src/components/${name}/${name}`;
		kindLine = "";
	}

	if (fs.existsSync(storyAbs)) {
		throw new Error(`already exists: ${storyAbs}`);
	}

	const storyContent = `import { ${name} } from "${componentImport}";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
${kindLine}\tdescription: "TODO: describe ${name}.",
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
		.option("--editor", "wrap body in oas-readable-width (readable line length)")
		.option("--fill", "view fills the full stage width like a real leaf (fill: true)")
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

	g.command("popover <name>")
		.description("generate a fully-wired Button + Popover (a popup) + story")
		.option("--variant <variant>", "popover body: filterable (default), list, grouped, or action")
		.action((name, opts, cmd) => {
			const json = cmd.optsWithGlobals().json;
			try {
				const root = resolveProjectRoot();
				const result = generatePopover(root, name, opts);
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
