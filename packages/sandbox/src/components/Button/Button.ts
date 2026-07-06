import "./Button.css";
import { html } from "@arrow-js/core";
import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";
import { icon } from "../icons";

export interface ButtonOptions {
	/** Button text. Omit for an icon-only button (use `variant: "icon"`). */
	label?: ArrowExpression;
	/** Leading icon name (from `icons.ts`). */
	icon?: string;
	/** Trailing icon name — e.g. `chevron-down` for a dropdown/picker trigger. */
	trailingIcon?: string;
	/** `default` / `cta` (Obsidian `.mod-cta`) / `ghost` (transparent toolbar look) /
	 *  `icon` (icon-only Obsidian `.clickable-icon`). */
	variant?: "default" | "cta" | "ghost" | "icon";
	/** Accessible name — required for the icon-only variant. */
	ariaLabel?: string;
	disabled?: () => boolean;
	onClick: (e: Event) => void;
}

/**
 * Button primitive with leading/trailing icon slots. Built on Obsidian's own
 * button styling (`.mod-cta`, `.clickable-icon`) plus a small `oas-btn` layer for
 * the icon+label layout, so it ports 1:1. The ghost + trailing caret shape is the
 * picker/dropdown trigger (Model / Thinking); icon-only is the info/action trigger.
 */
export function Button({
	label,
	icon: iconName,
	trailingIcon,
	variant = "default",
	ariaLabel,
	disabled,
	onClick,
}: ButtonOptions): ArrowTemplate {
	if (variant === "icon") {
		return html`<button
			class="clickable-icon oas-btn-icon"
			aria-label="${ariaLabel ?? ""}"
			.disabled="${() => disabled?.() ?? false}"
			@click="${onClick}"
		>${iconName ? icon(iconName) : ""}</button>`;
	}

	const cls =
		variant === "cta"
			? "oas-btn mod-cta"
			: variant === "ghost"
				? "oas-btn oas-btn-ghost"
				: "oas-btn";

	return html`<button
		class="${cls}"
		.disabled="${() => disabled?.() ?? false}"
		@click="${onClick}"
	>
		${iconName ? html`<span class="oas-btn-icon-slot">${icon(iconName)}</span>` : ""}
		${label === undefined ? "" : html`<span class="oas-btn-label">${label}</span>`}
		${trailingIcon ? html`<span class="oas-btn-icon-slot oas-btn-trailing">${icon(trailingIcon)}</span>` : ""}
	</button>`;
}
