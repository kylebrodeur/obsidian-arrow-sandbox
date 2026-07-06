import { html, reactive } from "@arrow-js/core";
import { Button } from "../../src/components/Button/Button";
import { ItemRow } from "../../src/components/ItemRow";
import { Popover } from "../../src/components/Popover/Popover";
import { Toggle } from "../../src/components/Toggle";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Structural / ItemRow",
	description:
		"A single Obsidian row (.setting-item): name + optional description + optional right-side control slot. Reused across views and components. Section headers use .setting-item-heading directly — a heading is not a row.",
	status: "live",
	componentPath: "src/components/ItemRow.ts",
	variants: {
		default: {
			render: () =>
				ItemRow({
					name: "Setting name",
					description: "One-line description of what this row is for.",
				}),
			notes: "A name and a one-line description, with no right-side control.",
		},
		with_toggle: {
			render: () => {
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
			notes: "A row whose control slot holds a Toggle for an on/off setting.",
		},
		with_button: {
			render: () =>
				ItemRow({
					name: "Rebuild index",
					description: "Re-scan the vault and rebuild the search index.",
					control: html`<button class="mod-cta">Rebuild</button>`,
				}),
			notes: "A row whose control slot holds a call-to-action button for an action.",
		},
		name_only: {
			render: () => ItemRow({ name: "Just a label, no description or control" }),
			notes: "Just a name — no description line and no control slot.",
		},
		with_menu: {
			render: () => {
				const s = reactive({ open: false });
				let anchor: HTMLElement | null = null;
				return html`
					${ItemRow({
						name: "Meeting notes",
						description: "Row whose control opens an actions menu",
						control: Button({
							icon: "more",
							variant: "icon",
							ariaLabel: "Options",
							onClick: (e) => {
								anchor = (e.target as HTMLElement).closest("button");
								s.open = !s.open;
							},
						}),
					})}
					${Popover({
						isOpen: () => s.open,
						onDismiss: () => {
							s.open = false;
						},
						position: { mode: "anchor", anchor: () => anchor, placement: "bottom", align: "end" },
						width: "160px",
						variant: {
							kind: "list",
							items: () => ["Rename", "Duplicate", "Delete"],
							key: (a) => a,
							label: (a) => a,
							onSelect: () => {
								s.open = false;
							},
						},
					})}
				`;
			},
			notes:
				"The control button opens a row-actions Popover menu (Rename / Duplicate / Delete) — click-outside or Esc closes.",
		},
	},
});
