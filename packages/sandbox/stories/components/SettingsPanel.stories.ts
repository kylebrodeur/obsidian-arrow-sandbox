import { SettingsPanel } from "../../src/components/SettingsPanel";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Settings / SettingsPanel",
	description:
		"Full settings panel with vertical tabs, feature toggles, a keyed list, and an async boundary() section. The canonical reference for Obsidian settings-style components.",
	status: "live",
	kind: "component",
	componentPath: "src/components/SettingsPanel.ts",
	variants: {
		default: () => SettingsPanel(),
	},
});
