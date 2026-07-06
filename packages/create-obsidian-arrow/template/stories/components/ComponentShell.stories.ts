import { html } from "@arrow-js/core";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Structural / Card",
	description:
		"Standard panel container for standalone components. Use oas-shell-panel as the root wrapper when a component needs its own card frame.",
	status: "live",
	componentPath: "src/utilities.css",
	variants: {
		default: {
			render: () => html`
				<div class="oas-shell-panel" style="max-width: 320px;">
					<div class="setting-item-name">Panel heading</div>
					<div class="setting-item-description">Panel description or sub-content goes here.</div>
					<div><button class="mod-cta">Primary action</button></div>
				</div>
			`,
			notes: "A card with a heading, a description, and a primary action button.",
		},
		with_badge: {
			render: () => html`
				<div class="oas-shell-panel" style="max-width: 320px;">
					<div class="oas-flex oas-items-center oas-justify-between">
						<div class="setting-item-name">Panel with badge</div>
						<span class="oas-badge is-live">live</span>
					</div>
					<div class="setting-item-description">Panel using oas-badge alongside shell.</div>
				</div>
			`,
			notes: "A card whose heading pairs with an oas-badge status pill.",
		},
	},
});
