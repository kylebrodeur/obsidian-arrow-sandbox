import { reactive } from "@arrow-js/core";
import { TabBar } from "../../src/components/TabBar/TabBar";
import { defineStories } from "../../tools/viewer/stories";

const TABS = [
	{ id: "overview", label: "Overview", icon: "file" },
	{ id: "activity", label: "Activity" },
	{ id: "settings", label: "Settings" },
];

export default defineStories({
	title: "Structural / TabBar",
	description:
		"A horizontal strip of Tab buttons for a view header. Caller owns selection state — TabBar renders the tabs and fires onSelect. Sits in the oas-shell-view-header slot.",
	status: "live",
	componentPath: "src/components/TabBar/TabBar.ts",
	variants: {
		default: {
			render: () => {
				const s = reactive({ active: "overview" });
				return TabBar({
					tabs: TABS,
					key: (t) => t.id,
					label: (t) => t.label,
					icon: (t) => t.icon,
					active: (t) => t.id === s.active,
					onSelect: (t) => {
						s.active = t.id;
					},
				});
			},
			notes: "Click tabs to switch — active state managed by the story's reactive state.",
		},
		many_tabs: {
			render: () => {
				const MANY = Array.from({ length: 8 }, (_, i) => ({
					id: String(i),
					label: `Tab ${i + 1}`,
				}));
				const s = reactive({ active: "0" });
				return TabBar({
					tabs: MANY,
					key: (t) => t.id,
					label: (t) => t.label,
					active: (t) => t.id === s.active,
					onSelect: (t) => {
						s.active = t.id;
					},
				});
			},
			notes: "Many tabs — the bar scrolls horizontally without a scrollbar.",
		},
	},
});
