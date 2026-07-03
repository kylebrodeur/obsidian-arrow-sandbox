#!/usr/bin/env node
/**
 * Usage:
 *   pnpm create:view ChatView   → src/views/ChatView/ + stories/views/ChatView.stories.ts
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const viewName = process.argv[2];

if (!viewName) {
	console.error("Usage: pnpm create:view <ViewName>");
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

const tsContent = `import "./${viewName}.css";
import { component, html } from "@arrow-js/core";
import type { ArrowTemplate } from "@arrow-js/core";

export const ${viewName} = component((): ArrowTemplate => {
	return html\`
		<div class="oas-settings">
			<div class="setting-item setting-item-heading">
				<div class="setting-item-info">
					<div class="setting-item-name">${viewName}</div>
				</div>
			</div>
		</div>
	\`;
});
`;

const cssContent = `/* ${viewName} layout and chrome */\n`;

const stateContent = `import { reactive } from "@arrow-js/core";

export const state = reactive({
	// TODO: add view state
});
`;

const storyContent = `import { defineStories } from "../../tools/viewer/stories";
import { ${viewName} } from "../../src/views/${viewName}/${viewName}";

export default defineStories({
	kind: "view",
	description: "TODO: describe ${viewName}.",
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

console.log(`Created src/views/${viewName}/`);
console.log(`  ${viewName}.ts, ${viewName}.css, state.ts`);
console.log(`Created stories/views/${viewName}.stories.ts`);
