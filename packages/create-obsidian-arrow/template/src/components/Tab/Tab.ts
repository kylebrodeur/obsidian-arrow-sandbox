import "./Tab.css";
import { html } from "@arrow-js/core";
import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";
import { icon } from "../icons";

export interface TabOptions {
	/** Tab label. */
	label: ArrowExpression;
	/** Optional leading icon (icons.ts name). */
	icon?: string;
	/** Whether this tab is active — a getter so it tracks live state. */
	active: () => boolean;
	/** Click handler. Typed `Event` (Arrow rejects narrowed handler params). */
	onClick: (e: Event) => void;
}

/**
 * A single horizontal tab button for use in a view header. Sits inside an
 * `.oas-tab-bar` (rendered by TabBar). Active state is communicated by the
 * caller via the `active` getter — Tab itself is stateless.
 * Custom `oas-tab` classes + Obsidian tokens; ports 1:1.
 */
export function Tab({ label, icon: iconName, active, onClick }: TabOptions): ArrowTemplate {
	return html`<button
		class="${() => (active() ? "oas-tab is-active" : "oas-tab")}"
		@click="${onClick}"
	>
		${iconName ? html`<span class="oas-tab-icon">${icon(iconName)}</span>` : ""}
		<span class="oas-tab-label">${label}</span>
	</button>`;
}
