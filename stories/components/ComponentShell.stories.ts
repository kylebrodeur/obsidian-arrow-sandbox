import { html } from "@arrow-js/core";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Shells / Component Shell",
	description:
		"Standard panel container for standalone components. Use oas-shell-panel as the root wrapper when a component needs its own card frame.",
	status: "live",
	componentPath: "src/utilities.css",
	variants: {
		default: () => html`
			<div class="oas-shell-panel" style="max-width: 320px;">
				<div class="setting-item-name">Panel heading</div>
				<div class="setting-item-description">Panel description or sub-content goes here.</div>
				<div><button class="mod-cta">Primary action</button></div>
			</div>
		`,
		with_badge: () => html`
			<div class="oas-shell-panel" style="max-width: 320px;">
				<div class="oas-flex oas-items-center oas-justify-between">
					<div class="setting-item-name">Panel with badge</div>
					<span class="oas-badge is-live">live</span>
				</div>
				<div class="setting-item-description">Panel using oas-badge alongside shell.</div>
			</div>
		`,
	},
});
