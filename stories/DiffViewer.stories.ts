import { DiffViewer } from "../src/components/DiffViewer/DiffViewer";
import { defineStories } from "../tools/viewer/stories";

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

# Team Standup — 2026-07-02

Notes from today's standup.

## Done

- Reviewed and merged the PR for the search panel
- Fixed the token filter in the reference viewer
- Added DiffViewer component to the sandbox

## In Progress

- Documentation updates
- Editor pane integration

## Notes

See the project board for full task breakdown.
Next standup: Thursday.
`;

const SHORT_ORIGINAL = `function greet(name: string): string {
	return "Hello, " + name;
}
`;

const SHORT_MODIFIED = `function greet(name: string, greeting = "Hello"): string {
	return \`\${greeting}, \${name}!\`;
}
`;

export default defineStories({
	title: "DiffViewer",
	description:
		"CodeMirror 6 MergeView — side-by-side diff using the same engine as Obsidian's editor. Changed lines highlight inline; unchanged sections collapse.",
	status: "live",
	componentPath: "src/components/DiffViewer/DiffViewer.ts",
	variants: {
		"markdown document": () => DiffViewer({ original: ORIGINAL, modified: MODIFIED }),
		"code snippet": () => DiffViewer({ original: SHORT_ORIGINAL, modified: SHORT_MODIFIED }),
		"reversed (b-a)": () =>
			DiffViewer({ original: ORIGINAL, modified: MODIFIED, orientation: "b-a" }),
	},
});
