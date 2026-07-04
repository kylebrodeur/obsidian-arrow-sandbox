import { html, reactive } from "@arrow-js/core";
import { Toggle } from "../../src/components/SettingsPanel";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Settings / Toggle",
	description:
		"Obsidian-native checkbox toggle used in settings rows. Pass a reactive getter and an onToggle handler.",
	status: "live",
	componentPath: "src/components/SettingsPanel.ts",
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
		in_setting_row: () => {
			const state = reactive({ enabled: true });
			return html`
				<div class="setting-item">
					<div class="setting-item-info">
						<div class="setting-item-name">Enable feature</div>
						<div class="setting-item-description">Toggles the feature on or off.</div>
					</div>
					<div class="setting-item-control">
						${Toggle(
							() => state.enabled,
							() => {
								state.enabled = !state.enabled;
							}
						)}
					</div>
				</div>
			`;
		},
	},
});
