#!/usr/bin/env node
/**
 * Usage:
 *   pnpm create:component Composer                  → src/components/Composer/ (with CSS)
 *   pnpm create:component icons                     → src/components/icons.ts (flat, no args)
 *   pnpm create:component ChatView/ChatComposer      → src/views/ChatView/ChatComposer.ts (flat)
 *   pnpm create:component ChatView/Widget --css      → src/views/ChatView/Widget/ (with CSS)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const flags = process.argv.slice(2).filter((a) => a.startsWith("--"));
const withCss = flags.includes("--css");

if (!args[0]) {
	console.error("Usage: pnpm create:component <[ViewName/]ComponentName> [--css]");
	process.exit(1);
}

const parts = args[0].split("/");
const componentName = parts.pop();
const parentView = parts[0]; // e.g. "ChatView" or undefined

let srcDir;
let storyPath;
let isFolder;

if (parentView) {
	// View-specific: flat by default, folder with --css
	const viewDir = path.join(root, "src", "views", parentView);
	isFolder = withCss;
	srcDir = isFolder ? path.join(viewDir, componentName) : viewDir;
	storyPath = path.join(root, "stories", "views", parentView, `${componentName}.stories.ts`);
} else {
	// Primitive: folder with CSS by default
	isFolder = true;
	srcDir = path.join(root, "src", "components", componentName);
	storyPath = path.join(root, "stories", "components", `${componentName}.stories.ts`);
}

const tsFile = isFolder
	? path.join(srcDir, `${componentName}.ts`)
	: path.join(srcDir, `${componentName}.ts`);
const cssFile = isFolder ? path.join(srcDir, `${componentName}.css`) : null;

// Component .ts stub
const cssImport = cssFile ? `import "./${componentName}.css";\n` : "";
const tsContent = `${cssImport}import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";

export function ${componentName}(): ArrowExpression {
	return html\`<div class="${componentName
		.replace(/([A-Z])/g, (m, l, i) => (i ? "-" : "") + l.toLowerCase())
		.replace(/^-/, "")}">TODO</div>\`;
}
`;

// Story stub
const importPath = "../../tools/viewer/stories";
const componentImport = parentView
	? `../../src/views/${parentView}/${componentName}`
	: `../../src/components/${isFolder ? `${componentName}/` : ""}${componentName}`;
const kindLine = parentView ? `\tkind: "component",\n` : "";

const storyContent = `import { defineStories } from "${importPath}";
import { ${componentName} } from "${componentImport}";

export default defineStories({
${kindLine}\tdescription: "TODO: describe ${componentName}.",
\tstatus: "draft",
\tvariants: {
\t\tdefault: () => ${componentName}(),
\t},
});
`;

// Write files
if (isFolder) fs.mkdirSync(srcDir, { recursive: true });
else fs.mkdirSync(path.dirname(tsFile), { recursive: true });

if (fs.existsSync(tsFile)) {
	console.error(`Already exists: ${tsFile}`);
	process.exit(1);
}

fs.writeFileSync(tsFile, tsContent);
console.log(`Created: ${path.relative(root, tsFile)}`);

if (cssFile) {
	fs.writeFileSync(cssFile, `/* ${componentName} styles */\n`);
	console.log(`Created: ${path.relative(root, cssFile)}`);
}

fs.mkdirSync(path.dirname(storyPath), { recursive: true });
if (!fs.existsSync(storyPath)) {
	fs.writeFileSync(storyPath, storyContent);
	console.log(`Created: ${path.relative(root, storyPath)}`);
} else {
	console.log(`Story already exists, skipped: ${path.relative(root, storyPath)}`);
}
