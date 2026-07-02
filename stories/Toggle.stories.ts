import { reactive } from "@arrow-js/core";
import { Toggle } from "../src/components/SettingsPanel";
import { defineStories } from "../tools/viewer/stories";

export default defineStories({
	description: "Obsidian checkbox-container toggle used by SettingsPanel.",
	componentPath: "src/components/SettingsPanel.ts",
	status: "live",
	variants: {
		interactive: () => {
			const state = reactive({ on: true });
			return Toggle(
				() => state.on,
				() => {
					state.on = !state.on;
				}
			);
		},
		off: {
			render: () =>
				Toggle(
					() => false,
					() => {}
				),
			notes: "Static off state (click does nothing).",
		},
	},
});
