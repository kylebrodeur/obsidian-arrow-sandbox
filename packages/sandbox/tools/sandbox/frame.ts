import { html } from "@arrow-js/core";
import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";
import { chromeState, startFrameResize, toggleFrameCollapsed } from "./layout";

/**
 * Story details frame — resizable/collapsible left panel showing story metadata
 * (REFERENCES, VARIANTS, etc.). This is sandbox chrome, not an Obsidian leaf.
 *
 * No view-header here: the breadcrumb lives in the top toolbar, and the right
 * canvas shows whatever view-header the story component defines.
 */
export const Frame = (content: ArrowExpression): ArrowTemplate => html`
	<div
		class="${() => `oasbox-frame${chromeState.frameCollapsed ? " is-collapsed" : ""}`}"
		style="${() => (chromeState.frameCollapsed ? "" : `flex-basis:${chromeState.frameWidth}px`)}"
	>
		<button
			class="oasbox-frame-toggle clickable-icon"
			aria-label="Toggle details panel"
			@click="${toggleFrameCollapsed}"
		>${() => (chromeState.frameCollapsed ? "›" : "‹")}</button>
		<div class="oasbox-view-content">${content}</div>
		<div
			class="oasbox-frame-resize-handle"
			aria-hidden="true"
			@mousedown="${startFrameResize}"
		></div>
	</div>
`;
