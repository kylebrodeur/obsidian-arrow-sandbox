import "./Popover.css";
import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";
import { html, nextTick } from "@arrow-js/core";
import { EmptyState } from "../EmptyState/EmptyState";
import { ListItem } from "../ListItem/ListItem";
import { SearchField } from "../SearchField/SearchField";
import { SectionLabel } from "../SectionLabel/SectionLabel";
import { bindDismiss, type PopoverPosition, placePopover } from "./controller";

export type { PopoverPosition } from "./controller";

export type PopoverVariant<T> =
	| {
			kind: "list";
			items: () => T[];
			key: (i: T) => string;
			label: (i: T) => ArrowExpression;
			description?: (i: T) => ArrowExpression;
			selected?: (i: T) => boolean;
			trailing?: "check" | "caret";
			onSelect: (i: T) => void;
			emptyText?: string;
	  }
	| {
			kind: "filterable";
			items: () => T[];
			filter: () => string;
			onFilter: (q: string) => void;
			/** Default matches the (string) label case-insensitively; pass for custom/templated labels. */
			match?: (i: T, q: string) => boolean;
			key: (i: T) => string;
			label: (i: T) => ArrowExpression;
			description?: (i: T) => ArrowExpression;
			select?: "single" | "multi";
			selected?: (i: T) => boolean;
			onSelect: (i: T) => void;
			placeholder?: string;
			nav?: { kind: "back" | "close"; onClick: () => void };
			emptyText?: string;
	  }
	| {
			kind: "grouped";
			groups: () => { label: string; items: T[] }[];
			key: (i: T) => string;
			label: (i: T) => ArrowExpression;
			selected?: (i: T) => boolean;
			trailing?: "check" | "caret";
			onSelect: (i: T) => void;
	  }
	| { kind: "action"; body: ArrowExpression };

export interface PopoverOptions<T> {
	/** Reactive open state — the shell renders the box only when true. */
	isOpen: () => boolean;
	/** Called by the controller on click-outside or Escape. */
	onDismiss: () => void;
	position: PopoverPosition;
	/** Optional uppercase header label. */
	header?: ArrowExpression;
	/** Fixed width (e.g. "260px"); omit to size to content. */
	width?: string;
	/** Clamp/flip container; defaults to the viewport. */
	bounds?: () => HTMLElement | null;
	rootClass?: string;
	variant: PopoverVariant<T>;
}

type ListVariant<T> = Extract<PopoverVariant<T>, { kind: "list" }>;
type FilterableVariant<T> = Extract<PopoverVariant<T>, { kind: "filterable" }>;
type GroupedVariant<T> = Extract<PopoverVariant<T>, { kind: "grouped" }>;

function row<T>(
	item: T,
	key: (i: T) => string,
	label: (i: T) => ArrowExpression,
	onSelect: (i: T) => void,
	opts: {
		description?: (i: T) => ArrowExpression;
		selected?: (i: T) => boolean;
		trailing?: "check" | "caret";
	}
): ArrowTemplate {
	return ListItem({
		label: label(item),
		description: opts.description?.(item),
		selected: opts.selected ? () => opts.selected?.(item) ?? false : undefined,
		trailing: opts.trailing,
		onClick: () => onSelect(item),
	}).key(key(item));
}

function listBody<T>(v: ListVariant<T>): ArrowExpression {
	return html`<div class="oas-popover-list">
		${() => {
			const items = v.items();
			if (items.length === 0) return EmptyState({ title: v.emptyText ?? "Nothing here" });
			return items.map((it) =>
				row(it, v.key, v.label, v.onSelect, {
					description: v.description,
					selected: v.selected,
					trailing: v.trailing,
				})
			);
		}}
	</div>`;
}

function filterableBody<T>(v: FilterableVariant<T>): ArrowExpression {
	const match = v.match ?? ((i: T, q: string) => `${v.label(i)}`.toLowerCase().includes(q));
	const trailing = v.select === "multi" ? "check" : undefined;
	return html`
		${SearchField({ value: v.filter, onInput: v.onFilter, placeholder: v.placeholder, nav: v.nav })}
		<div class="oas-popover-list">
			${() => {
				const q = v.filter().trim().toLowerCase();
				const items = q ? v.items().filter((i) => match(i, q)) : v.items();
				if (items.length === 0) return EmptyState({ title: v.emptyText ?? "No matches" });
				return items.map((it) =>
					row(it, v.key, v.label, v.onSelect, {
						description: v.description,
						selected: v.selected,
						trailing,
					})
				);
			}}
		</div>
	`;
}

function groupedBody<T>(v: GroupedVariant<T>): ArrowExpression {
	return html`<div class="oas-popover-list">
		${() =>
			v
				.groups()
				.flatMap((g) => [
					SectionLabel(g.label).key(`section:${g.label}`),
					...g.items.map((it) =>
						row(it, v.key, v.label, v.onSelect, { selected: v.selected, trailing: v.trailing })
					),
				])}
	</div>`;
}

function variantBody<T>(v: PopoverVariant<T>): ArrowExpression {
	switch (v.kind) {
		case "list":
			return listBody(v);
		case "filterable":
			return filterableBody(v);
		case "grouped":
			return groupedBody(v);
		case "action":
			return v.body;
	}
}

let uid = 0;

/**
 * The Popover primitive: a contained, reusable shell that renders one of four
 * variant bodies (list · filterable · grouped · single-action) and delegates all
 * placement + dismiss to the shared controller. Anchor it anywhere inside a shell
 * by passing a trigger element via `position`. Composed from the structural
 * primitives (ListItem, SearchField, SectionLabel, EmptyState).
 */
export function Popover<T>(o: PopoverOptions<T>): ArrowTemplate {
	const id = `oas-popover-${uid++}`;
	let teardown: (() => void) | null = null;

	const settle = (): void => {
		const el = document.getElementById(id);
		if (el) placePopover(el, o.position, o.bounds?.() ?? null);
	};

	const bindOnce = (el: HTMLElement): void => {
		if (teardown) return;
		window.addEventListener("scroll", settle, true);
		window.addEventListener("resize", settle);
		const anchor = o.position.mode === "anchor" ? o.position.anchor() : null;
		const undismiss = bindDismiss(el, o.onDismiss, { ignore: [anchor] });
		teardown = () => {
			window.removeEventListener("scroll", settle, true);
			window.removeEventListener("resize", settle);
			undismiss();
		};
	};

	// Position the (always-mounted) box after the is-hidden class is removed so it's
	// measurable. Scheduled via nextTick — it fires on a microtask regardless of tab
	// visibility (requestAnimationFrame is paused in background tabs), and the element
	// already exists (always-mounted), so there's no commit race.
	const place = (): void => {
		const el = document.getElementById(id);
		if (!el || !o.isOpen()) return;
		placePopover(el, o.position, o.bounds?.() ?? null);
		bindOnce(el);
	};

	const close = (): void => {
		teardown?.();
		teardown = null;
	};

	const positionClass =
		o.position.mode === "caret"
			? "oas-popover--caret"
			: o.position.mode === "inline"
				? "oas-popover--inline"
				: "oas-popover--anchor";
	const base = `oas-popover ${positionClass}${o.rootClass ? ` ${o.rootClass}` : ""}`;

	// The box is ALWAYS in the DOM — visibility is a reactive `is-hidden` class, not a
	// conditional create. That keeps `getElementById` reliable (no Arrow commit race)
	// and mirrors the plugin's session popover. The open/close side effect (position +
	// wire/teardown dismiss) is driven from the class getter, which reliably re-runs on
	// isOpen — a separate side-effect-only slot did not re-subscribe.
	const classFor = (): string => {
		const open = o.isOpen();
		if (open) void nextTick(place);
		else close();
		return open ? base : `${base} is-hidden`;
	};

	return html`<div
		id="${id}"
		class="${classFor}"
		style="${o.width ? `width:${o.width}` : ""}"
	>
		${o.header === undefined ? "" : html`<div class="oas-popover-header">${o.header}</div>`}
		${variantBody(o.variant)}
	</div>`;
}
