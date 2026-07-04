import { html } from "@arrow-js/core";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Shells / View Shell",
	description:
		"Standard view structure: header, scrollable body, pinned footer. Copy this pattern for any new view — duplicate the view folder and change names and imports.",
	status: "live",
	kind: "view",
	componentPath: "src/utilities.css",
	variants: {
		default: () => html`
			<div class="oas-shell-view" style="height: 320px; border: 1px dashed var(--background-modifier-border);">
				<div class="oas-shell-view-header" style="padding: var(--size-4-2) var(--size-4-3); background: var(--background-secondary); border-bottom: 1px solid var(--background-modifier-border);">
					View header (breadcrumbs, actions)
				</div>
				<div class="oas-shell-view-body" style="padding: var(--size-4-3);">
					<p>Scrollable content area. Add more items here to see scrolling.</p>
					${Array.from({ length: 8 }, (_, i) =>
						html`<div class="setting-item"><div class="setting-item-info"><div class="setting-item-name">Item ${i + 1}</div></div></div>`.key(
							i
						)
					)}
				</div>
				<div class="oas-shell-view-footer" style="padding: var(--size-4-2) var(--size-4-3);">
					View footer (status bar, actions)
				</div>
			</div>
		`,
		body_only: () => html`
			<div class="oas-shell-view" style="height: 320px; border: 1px dashed var(--background-modifier-border);">
				<div class="oas-shell-view-body" style="padding: var(--size-4-3);">
					<p>View with body only — no header or footer.</p>
				</div>
			</div>
		`,
	},
});
