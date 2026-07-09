import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";
import { html } from "@arrow-js/core";

export interface ItemRowOptions {
	/** Row title. A string renders once; a `() => string` getter tracks live state. */
	name: ArrowExpression;
	/** Optional secondary line under the name. String, reactive getter, or any Arrow expression. */
	description?: ArrowExpression;
	/** Optional right-side control slot — a Toggle, button, status span, ⋯ menu, etc. */
	control?: ArrowExpression;
}

/**
 * A single Obsidian row: `.setting-item` wrapping `.setting-item-info`
 * (name + optional description) and an optional `.setting-item-control` slot.
 *
 * Pure Obsidian classes — ports 1:1 and is reused across views and components
 * (settings panels, list views, etc.), not just settings. Compose the control
 * slot with a `Toggle`, a `button.mod-cta`, a clickable-icon menu, a status
 * span, or any Arrow expression. Section headers use `.setting-item-heading`
 * markup directly — a heading is not a row, so it is not a variant here.
 */
export const ItemRow = ({ name, description, control }: ItemRowOptions): ArrowTemplate => html`
  <div class="setting-item">
    <div class="setting-item-info">
      <div class="setting-item-name">${name}</div>
      ${description === undefined ? "" : html`<div class="setting-item-description">${description}</div>`}
    </div>
    ${control === undefined ? "" : html`<div class="setting-item-control">${control}</div>`}
  </div>
`;
