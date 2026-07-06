import { DiffViewerView } from "../../../src/views/DiffViewer/DiffViewerView";
import { defineStories } from "../../../tools/viewer/stories";

const ORIGINAL = `---
title: Meeting Notes
status: draft
---

# Team Standup

Quick notes from today's standup.

## Done

- Reviewed the PR for the search panel
- Fixed the token filter in the reference viewer

## In Progress

- Arrow component for the diff viewer
- Documentation updates

## Notes

See the project board for full task breakdown.
`;

const MODIFIED = `---
title: Meeting Notes
status: complete
tags: [standup, team]
---

# Team Standup — 2026-07-04

Notes from today's standup.

## Done

- Reviewed and merged the PR for the search panel
- Fixed the token filter in the reference viewer
- Added DiffViewer view to the sandbox

## In Progress

- Documentation updates
- Editor pane integration

## Notes

See the project board for full task breakdown.
Next standup: Thursday.
`;

const CODE_ORIGINAL = `function greet(name: string): string {
\treturn "Hello, " + name;
}

const result = greet("world");
console.log(result);
`;

const CODE_MODIFIED = `function greet(name: string, greeting = "Hello"): string {
\treturn \`\${greeting}, \${name}!\`;
}

const result = greet("world", "Hi");
console.log(result);
`;

export default defineStories({
	title: "Editor / DiffViewer",
	description:
		"Full-pane diff editor using CodeMirror 6 MergeView. Header shows file labels and accept/reject actions. Body fills the remaining height — CM6 manages internal scrolling. `fill: true` so the side-by-side diff uses the full stage width (like a real leaf).",
	status: "live",
	kind: "view",
	fill: true,
	componentPath: "src/views/DiffViewer/DiffViewerView.ts",
	variants: {
		markdown: {
			render: () =>
				DiffViewerView({
					original: ORIGINAL,
					modified: MODIFIED,
					originalLabel: "notes-draft.md",
					modifiedLabel: "notes-revised.md",
				}),
			notes: "A Markdown file diff — front-matter and prose changes shown side by side.",
		},
		code: {
			render: () =>
				DiffViewerView({
					original: CODE_ORIGINAL,
					modified: CODE_MODIFIED,
					originalLabel: "utils.ts (original)",
					modifiedLabel: "utils.ts (modified)",
				}),
			notes: "A TypeScript file diff — a refactored function shown side by side.",
		},
	},
});
