import { reactive } from "@arrow-js/core";
import { Toggle } from "../../src/components/Toggle";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Controls / Toggle",
	description:
		"Obsidian-native checkbox toggle. Pass a reactive getter and an onToggle handler. Reusable in any view or component, not just settings.",
	status: "live",
	componentPath: "src/components/Toggle.ts",
	variants: {
		on: () => {
			const state = reactive({ enabled: true });
			return Toggle(
				() => state.enabled,
				() => {
					state.enabled = !state.enabled;
				}
			);
		},
		off: () => {
			const state = reactive({ enabled: false });
			return Toggle(
				() => state.enabled,
				() => {
					state.enabled = !state.enabled;
				}
			);
		},
	},
});
