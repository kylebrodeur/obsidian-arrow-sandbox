import { html, reactive } from "@arrow-js/core";
import { ItemRow } from "../../src/components/ItemRow";
import { Toggle } from "../../src/components/Toggle";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Structural / Item row",
	description:
		"A single Obsidian row (.setting-item): name + optional description + optional right-side control slot. Reused across views and components. Section headers use .setting-item-heading directly — a heading is not a row.",
	status: "live",
	componentPath: "src/components/ItemRow.ts",
	variants: {
		default: () =>
			ItemRow({
				name: "Setting name",
				description: "One-line description of what this row is for.",
			}),
		with_toggle: () => {
			const state = reactive({ enabled: true });
			return ItemRow({
				name: "Enable feature",
				description: "Turns the feature on or off.",
				control: Toggle(
					() => state.enabled,
					() => {
						state.enabled = !state.enabled;
					}
				),
			});
		},
		with_button: () =>
			ItemRow({
				name: "Rebuild index",
				description: "Re-scan the vault and rebuild the search index.",
				control: html`<button class="mod-cta">Rebuild</button>`,
			}),
		name_only: () => ItemRow({ name: "Just a label, no description or control" }),
	},
});
