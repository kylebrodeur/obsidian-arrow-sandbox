import { ListItem } from "../../src/components/ListItem/ListItem";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Structural / ListItem",
	description:
		"Compact clickable row for dense lists — popover items, menus. Label + optional description, a selected state, and a trailing check or caret. Distinct from ItemRow, which is the chunkier settings-density row.",
	status: "live",
	componentPath: "src/components/ListItem/ListItem.ts",
	variants: {
		plain: {
			render: () => ListItem({ label: "Claude Opus 4.8", onClick: () => {} }),
			notes: "Just a label — the baseline row.",
		},
		with_description: {
			render: () =>
				ListItem({
					label: "/summarize",
					description: "Summarize the current note",
					onClick: () => {},
				}),
			notes: "Two-line row: label plus a muted description, as command menus use.",
		},
		selected: {
			render: () => ListItem({ label: "Claude Opus 4.8", selected: () => true, onClick: () => {} }),
			notes: "Selected state — accent colour and semibold, for the active single-select row.",
		},
		trailing_check: {
			render: () =>
				ListItem({
					label: "web_search",
					selected: () => true,
					trailing: "check",
					onClick: () => {},
				}),
			notes: "Multi-select row with a trailing checkmark; the tick fills when selected.",
		},
		trailing_caret: {
			render: () => ListItem({ label: "Model", trailing: "caret", onClick: () => {} }),
			notes: "Row that opens a submenu — trailing caret affordance.",
		},
	},
});
