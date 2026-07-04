import { html } from "@arrow-js/core";
import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";

/**
 * Story details frame — fixed-width left panel showing story metadata
 * (REFERENCES, VARIANTS, etc.). This is sandbox chrome, not an Obsidian leaf.
 *
 * No view-header here: the breadcrumb lives in the top toolbar, and the right
 * canvas shows whatever view-header the story component defines.
 */
export const Frame = (content: ArrowExpression): ArrowTemplate => html`
	<div class="oasbox-frame">
		<div class="oasbox-view-content">${content}</div>
	</div>
`;
