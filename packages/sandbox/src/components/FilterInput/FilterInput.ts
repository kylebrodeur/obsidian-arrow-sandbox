import { html, reactive } from "@arrow-js/core";
import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";
import { Popover } from "../Popover/Popover";
import { SearchField } from "../SearchField/SearchField";

export interface FilterInputOptions<T> {
	/** Current query string — a getter so the input tracks live state. */
	value: () => string;
	/** Fired on every keystroke with the new value. */
	onInput: (value: string) => void;
	placeholder?: string;
	/** Items available for suggestion. A getter so the list can be reactive. */
	items: () => T[];
	/** Unique key per item. */
	key: (item: T) => string;
	/** Primary text for each suggestion row. */
	label: (item: T) => ArrowExpression;
	/** Optional secondary line in each suggestion row. */
	description?: (item: T) => ArrowExpression;
	/** Called when the user picks a suggestion. Typically sets `value` to the label
	 *  and closes any surrounding context (e.g. hides a results list). */
	onSelect: (item: T) => void;
	/** Override the default case-insensitive substring match. */
	match?: (item: T, query: string) => boolean;
	/** Width of the suggestion popover. Defaults to the wrapper's width via "100%". */
	suggestWidth?: string;
	/** Optional back/close nav on the SearchField. */
	nav?: { kind: "back" | "close"; onClick: () => void };
}

/**
 * Composed primitive: a SearchField that opens an autosuggest Popover below it
 * as the user types. Anchors the Popover to the wrapper span (so it spans the
 * full input width). Suggestions are filtered by the current query using the
 * default case-insensitive substring match or a custom `match` function.
 *
 * Composes SearchField + Popover. No CSS of its own — uses SearchField.css and
 * Popover.css. Ports 1:1.
 */
export function FilterInput<T>({
	value,
	onInput,
	placeholder,
	items,
	key,
	label,
	description,
	onSelect,
	match,
	suggestWidth,
	nav,
}: FilterInputOptions<T>): ArrowTemplate {
	const state = reactive({ open: false });
	// Anchor element — captured on first input call (the wrapper is in the DOM by then).
	let anchor: HTMLElement | null = null;
	// Unique class per instance so multiple FilterInputs on one page anchor correctly.
	const cls = `oas-filter-input-${Math.random().toString(36).slice(2, 7)}`;

	const matchFn = match ?? ((item: T, q: string) => `${label(item)}`.toLowerCase().includes(q));

	const suggestions = (): T[] => {
		const q = value().trim().toLowerCase();
		if (!q) return [];
		return items().filter((i) => matchFn(i, q));
	};

	return html`<span class="${cls}">
		${SearchField({
			value,
			onInput: (q) => {
				if (!anchor) anchor = document.querySelector(`.${cls}`) as HTMLElement;
				onInput(q);
				state.open = q.trim().length > 0;
			},
			placeholder,
			nav,
		})}
		${Popover({
			isOpen: () => state.open,
			onDismiss: () => {
				state.open = false;
			},
			position: { mode: "anchor", anchor: () => anchor, placement: "bottom", align: "start" },
			width: suggestWidth ?? "100%",
			variant: {
				kind: "list",
				items: suggestions,
				key,
				label,
				description,
				emptyText: "No matches",
				onSelect: (item) => {
					state.open = false;
					onSelect(item);
				},
			},
		})}
	</span>`;
}
