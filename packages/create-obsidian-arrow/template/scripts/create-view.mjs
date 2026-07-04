#!/usr/bin/env node
/**
 * Usage:
 *   pnpm create:view ChatView            → panel view (full-bleed)
 *   pnpm create:view NoteView --editor   → editor view (readable line width)
 *
 * Creates src/views/<ViewName>/ + stories/views/<ViewName>.stories.ts.
 * `--editor` wraps the view body in the portable `oas-readable-width` utility
 * and sets `surface: "editor"` in the story — you never hand-write the width
 * chrome, and it ports 1:1 because the wrapper lives in the component.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const editor = args.includes("--editor");
const viewName = args.find((a) => !a.startsWith("--"));

if (!viewName) {
	console.error("Usage: pnpm create:view <ViewName> [--editor]");
	process.exit(1);
}

const viewDir = path.join(root, "src", "views", viewName);
const storyDir = path.join(root, "stories", "views");

if (fs.existsSync(viewDir)) {
	console.error(`Already exists: src/views/${viewName}/`);
	process.exit(1);
}

fs.mkdirSync(viewDir, { recursive: true });
fs.mkdirSync(storyDir, { recursive: true });

// Settings-block stub indented for a given base tab depth, so both branches
// emit cleanly nested markup.
const settingsBlock = (baseTabs) => {
	const p = "\t".repeat(baseTabs);
	return [
		`${p}<div class="oas-settings">`,
		`${p}\t<div class="setting-item setting-item-heading">`,
		`${p}\t\t<div class="setting-item-info">`,
		`${p}\t\t\t<div class="setting-item-name">${viewName}</div>`,
		`${p}\t\t</div>`,
		`${p}\t</div>`,
		`${p}</div>`,
	].join("\n");
};

// Editor views wrap their content in the portable oas-readable-width utility so
// the readable line width is part of the component and ports into the plugin.
const inner = editor
	? `\t\t<div class="oas-readable-width">\n${settingsBlock(3)}\n\t\t</div>`
	: settingsBlock(2);

const tsContent = `import "./${viewName}.css";
import { component, html } from "@arrow-js/core";
import type { ArrowTemplate } from "@arrow-js/core";

export const ${viewName} = component((): ArrowTemplate => {
	return html\`
${inner}
	\`;
});
`;

const cssContent = `/* ${viewName} layout and chrome */\n`;

const stateContent = `import { reactive } from "@arrow-js/core";

export const state = reactive({
	// TODO: add view state
});
`;

const storyContent = `import { ${viewName} } from "../../src/views/${viewName}/${viewName}";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	kind: "view",
${editor ? '\tsurface: "editor",\n' : ""}	description: "TODO: describe ${viewName}.",
	status: "draft",
	variants: {
		default: () => ${viewName}(),
	},
});
`;

fs.writeFileSync(path.join(viewDir, `${viewName}.ts`), tsContent);
fs.writeFileSync(path.join(viewDir, `${viewName}.css`), cssContent);
fs.writeFileSync(path.join(viewDir, "state.ts"), stateContent);
fs.writeFileSync(path.join(storyDir, `${viewName}.stories.ts`), storyContent);

console.log(`Created src/views/${viewName}/ (${editor ? "editor" : "panel"} chrome)`);
console.log(`  ${viewName}.ts, ${viewName}.css, state.ts`);
console.log(`Created stories/views/${viewName}.stories.ts`);
