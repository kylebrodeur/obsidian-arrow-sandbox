import { TabbedView } from "../../src/views/TabbedView/TabbedView";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Views / TabbedView",
	description:
		"Reference for a multi-tab Obsidian plugin view. TabBar lives in the header slot; per-tab body panels are always-mounted and toggled with is-hidden, preserving scroll position and component state across switches. Duplicate this folder and replace TABS and body content.",
	status: "live",
	kind: "view",
	componentPath: "src/views/TabbedView/TabbedView.ts",
	variants: {
		default: {
			render: () => TabbedView(),
			notes:
				"Three tabs — Overview, Activity, Settings. Click to switch; body panels stay mounted.",
		},
	},
});
