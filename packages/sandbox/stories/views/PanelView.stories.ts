import { html } from "@arrow-js/core";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Views / Default (Full-Bleed) View",
	description:
		"Standard view structure: header, scrollable body, pinned footer. Copy this pattern for any new view — duplicate the view folder and change names and imports.",
	status: "live",
	kind: "view",
	componentPath: "src/utilities.css",
	variants: {
		default: {
			render: () => html`
				<div class="oas-shell-view" style="min-height: 320px;">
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
			notes:
				"The full shell: a pinned header, a scrollable body, and a pinned footer — the baseline structure to copy for a new view.",
		},
		body_only: {
			render: () => html`
				<div class="oas-shell-view" style="min-height: 320px;">
					<div class="oas-shell-view-body" style="padding: var(--size-4-3);">
						<p>View with body only — no header or footer.</p>
					</div>
				</div>
			`,
			notes: "Just the scrollable body region, with no header or footer chrome.",
		},
		expanding_footer: {
			render: () => html`
				<div class="oas-shell-view" style="min-height: 320px;">
					<div class="oas-shell-view-header oas-flex oas-items-center" style="padding: 0 var(--size-4-3); background: var(--background-secondary); border-bottom: 1px solid var(--background-modifier-border);">
						Header — pinned top at min-height (${"40px"})
					</div>
					<div class="oas-shell-view-body" style="padding: var(--size-4-3);">
						<p>Body fills the space between and scrolls. The footer below holds a
						contained component and expands past its min-height to fit it, staying
						pinned to the bottom.</p>
					</div>
					<div class="oas-shell-view-footer oas-flex oas-flex-col" style="gap: var(--size-4-2); padding: var(--size-4-3); background: var(--background-secondary);">
						<textarea class="oas-w-full" rows="3" placeholder="A composer that grows the footer…"></textarea>
						<div class="oas-flex oas-items-center oas-justify-between">
							<span class="setting-item-description">Footer expands for its contents</span>
							<button class="mod-cta">Send</button>
						</div>
					</div>
				</div>
			`,
			notes:
				"Footer holds a multi-row component and expands past its 40px min-height while staying pinned to the bottom; the body shrinks and scrolls to give it room.",
		},
	},
});
