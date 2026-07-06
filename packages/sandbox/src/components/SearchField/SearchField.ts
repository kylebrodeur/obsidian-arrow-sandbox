import "./SearchField.css";
import { html } from "@arrow-js/core";
import type { ArrowTemplate } from "@arrow-js/core";
import { icon } from "../icons";

export interface SearchFieldOptions {
	/** Current query — a getter so the input tracks live state. */
	value: () => string;
	/** Fired on every keystroke with the new value. */
	onInput: (value: string) => void;
	placeholder?: string;
	/** Optional leading nav button: `back` (‹) returns to a parent, `close` (✕) dismisses. */
	nav?: { kind: "back" | "close"; onClick: () => void };
}

/**
 * A filter input row. Standalone primitive — usable in any list/menu, not just a
 * popover. Optionally carries a leading back/close button. Custom `oas-search-field`
 * classes + Obsidian tokens, so it ports 1:1.
 */
export function SearchField({
	value,
	onInput,
	placeholder,
	nav,
}: SearchFieldOptions): ArrowTemplate {
	const input = html`<input
		type="text"
		class="oas-search-field-input"
		placeholder="${placeholder ?? ""}"
		.value="${() => value()}"
		@input="${(e: Event) => onInput((e.target as HTMLInputElement).value)}"
	/>`;

	if (!nav) {
		return html`<div class="oas-search-field">${input}</div>`;
	}

	return html`<div class="oas-search-field oas-search-field-nav">
		<button class="oas-search-field-nav-btn" @click="${nav.onClick}">
			${icon(nav.kind === "back" ? "chevron-left" : "x")}
		</button>
		${input}
	</div>`;
}
