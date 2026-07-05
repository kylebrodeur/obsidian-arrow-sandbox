import { component, html } from "@arrow-js/core";
import { previewState } from "./referencePreview";

/**
 * Canvas component for the reference pages (/reference and /reference/classes).
 * Renders inside the right-side ComponentCanvas when the route provides a canvas.
 *
 * Shows an empty state until the user clicks a "Preview" button on a list entry.
 * Once pinned, renders a caption and a live example stage.
 *
 * Sandbox chrome only — not ported into the plugin.
 */
export const ReferencePreviewCanvas = component(() => {
	return html`
		<div class="oasbox-reference-canvas">
			${() => {
				if (previewState.render === null) {
					return html`
						<div class="oasbox-reference-canvas-empty">
							Select "Preview" on any entry to render it here.
						</div>
					`;
				}
				return html`
					<div class="oasbox-reference-canvas-caption">
						<code>${() => previewState.label}</code>
					</div>
					<div class="oasbox-reference-canvas-stage">
						${() => (previewState.render !== null ? previewState.render() : html``)}
					</div>
				`;
			}}
		</div>
	`;
});
