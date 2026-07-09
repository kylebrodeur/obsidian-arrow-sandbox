import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";
import { html } from "@arrow-js/core";
import { Tab } from "../Tab/Tab";

export interface TabBarOptions<T> {
	/** The set of tabs to render. */
	tabs: T[];
	/** Unique key per tab (for Arrow keying). */
	key: (tab: T) => string;
	/** Primary label for each tab. */
	label: (tab: T) => ArrowExpression;
	/** Optional leading icon name (icons.ts) per tab. */
	icon?: (tab: T) => string | undefined;
	/** Returns true when a given tab is the active one — a getter so it tracks live state. */
	active: (tab: T) => boolean;
	/** Called when the user clicks a tab. */
	onSelect: (tab: T) => void;
}

/**
 * A horizontal strip of Tab buttons for a view header. Caller owns selection
 * state — `TabBar` only renders the tabs and fires `onSelect`. Renders inside
 * `.oas-shell-view-header` and fills it via `.oas-tab-bar` (which stretches to
 * 100% height so the active underline aligns with the header's bottom border).
 * Composes Tab; uses Tab.css for all styling; no own CSS.
 */
export function TabBar<T>({
	tabs,
	key,
	label,
	icon,
	active,
	onSelect,
}: TabBarOptions<T>): ArrowTemplate {
	return html`<div class="oas-tab-bar">
		${tabs.map((tab) =>
			Tab({
				label: label(tab),
				icon: icon?.(tab),
				active: () => active(tab),
				onClick: () => onSelect(tab),
			}).key(key(tab))
		)}
	</div>`;
}
