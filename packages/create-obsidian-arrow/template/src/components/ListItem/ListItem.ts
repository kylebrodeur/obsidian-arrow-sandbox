import "./ListItem.css";
import { html } from "@arrow-js/core";
import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";
import { icon } from "../icons";

export interface ListItemOptions {
	/** Primary text. */
	label: ArrowExpression;
	/** Optional secondary line — e.g. a command description. */
	description?: ArrowExpression;
	/** Selected/active state → `is-selected` styling. A getter so it tracks live. */
	selected?: () => boolean;
	/** Trailing indicator: `check` (multi-select tick), `caret` (submenu), or any custom node. */
	trailing?: "check" | "caret" | ArrowExpression;
	/** Row click. Typed `Event` (Arrow rejects narrowed handler params). */
	onClick: (e: Event) => void;
}

function trailingNode(trailing: ListItemOptions["trailing"]): ArrowExpression {
	if (trailing === "check") return html`<span class="oas-list-item-check"></span>`;
	if (trailing === "caret")
		return html`<span class="oas-list-item-caret">${icon("chevron-right")}</span>`;
	return trailing ?? "";
}

/**
 * A single compact, clickable row for dense lists (popover items, menus).
 * Distinct from `ItemRow`, which is the chunkier Obsidian `.setting-item` row.
 * Pure custom `oas-list-item` classes + Obsidian tokens, so it ports 1:1.
 */
export function ListItem({
	label,
	description,
	selected,
	trailing,
	onClick,
}: ListItemOptions): ArrowTemplate {
	return html`<div
		class="${() => (selected?.() ? "oas-list-item is-selected" : "oas-list-item")}"
		@click="${onClick}"
	>
		<div class="oas-list-item-main">
			<div class="oas-list-item-label">${label}</div>
			${description === undefined ? "" : html`<div class="oas-list-item-desc">${description}</div>`}
		</div>
		${trailing === undefined ? "" : trailingNode(trailing)}
	</div>`;
}
