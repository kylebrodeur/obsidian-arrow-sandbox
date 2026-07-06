import "./SectionLabel.css";
import { html } from "@arrow-js/core";
import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";

/**
 * An uppercase caption labelling a group of rows — used by grouped popovers and
 * any sectioned list. Custom `oas-section-label` class + Obsidian tokens.
 */
export function SectionLabel(label: ArrowExpression): ArrowTemplate {
	return html`<div class="oas-section-label">${label}</div>`;
}
