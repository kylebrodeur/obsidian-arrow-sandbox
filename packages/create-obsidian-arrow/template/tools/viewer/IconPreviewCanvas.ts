import { component, html } from "@arrow-js/core";
import { iconSvg } from "../../src/components/icons";
import { COLOR_OPTIONS, iconPreviewState, SIZE_OPTIONS } from "./iconPreview";

/**
 * Canvas component for the Icons reference page. Renders inside the right-side
 * component canvas. Shows an empty state until an icon is selected from the grid;
 * then displays the icon at the configured size/stroke/color with a copy snippet.
 * Sandbox chrome only — not ported.
 */
export const IconPreviewCanvas = component(() => {
	return html`
		<div class="oasbox-icon-preview-canvas">
			${() => {
				if (!iconPreviewState.selected) {
					return html`<div class="oasbox-icon-preview-empty">
						Click an icon to preview it here.
					</div>`;
				}

				const selected = iconPreviewState.selected;
				const snippet = `\${icon("${selected}")}`;

				// All three bindings read from iconPreviewState inside their getters so
				// Arrow tracks them as reactive dependencies and updates when controls change.
				const resolvedStroke = (): string => {
					const sv = iconPreviewState.strokeVar;
					return sv === "auto"
						? (SIZE_OPTIONS.find((s) => s.sizeVar === iconPreviewState.sizeVar)?.strokeVar ??
								"--icon-m-stroke-width")
						: sv;
				};

				return html`
					<div class="oasbox-icon-preview-stage" style="${() => `color: ${iconPreviewState.color}`}">
						<span
							class="oasbox-icon-preview-glyph"
							.innerHTML="${() => iconSvg(selected, iconPreviewState.sizeVar, resolvedStroke())}"
						></span>
					</div>

					<div class="oasbox-icon-preview-meta">
						<code class="oasbox-icon-preview-name">${selected}</code>
					</div>

					<div class="oasbox-icon-preview-snippet">
						<code>${snippet}</code>
					</div>

					<div class="oasbox-icon-preview-controls">
						<div class="oasbox-icon-control-group">
							<div class="oasbox-icon-control-label">Size</div>
							<div class="oasbox-icon-control-options">
								${SIZE_OPTIONS.map((opt) =>
									html`<button
										class="${() =>
											iconPreviewState.sizeVar === opt.sizeVar
												? "oasbox-icon-size-btn is-active"
												: "oasbox-icon-size-btn"}"
										@click="${() => {
											iconPreviewState.sizeVar = opt.sizeVar;
										}}"
									>${opt.label}</button>`.key(opt.sizeVar)
								)}
							</div>
						</div>

						<div class="oasbox-icon-control-group">
							<div class="oasbox-icon-control-label">Color</div>
							<div class="oasbox-icon-control-options">
								${COLOR_OPTIONS.map((opt) =>
									html`<button
										class="${() =>
											iconPreviewState.color === opt.value
												? "oasbox-icon-color-btn is-active"
												: "oasbox-icon-color-btn"}"
										style="${`color: ${opt.value === "currentColor" ? "var(--text-normal)" : opt.value}`}"
										@click="${() => {
											iconPreviewState.color = opt.value;
										}}"
									>${opt.label}</button>`.key(opt.label)
								)}
							</div>
						</div>
					</div>
				`;
			}}
		</div>
	`;
});
