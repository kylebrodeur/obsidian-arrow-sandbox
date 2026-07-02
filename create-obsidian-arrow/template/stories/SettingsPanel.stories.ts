import { SettingsPanel } from "../src/components/SettingsPanel";
import { defineStories } from "../tools/viewer/stories";

export default defineStories({
	description: "Vertical tabs, toggles, a keyed list, and an async boundary() section.",
	status: "live",
	variants: {
		default: () => SettingsPanel(),
	},
	children: ["toggle"],
});
