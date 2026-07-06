/**
 * ExampleView — a fuller reference for a new Obsidian plugin view.
 *
 * Demonstrates the full structural primitive set in one view:
 *   Button       — sort trigger, filter-options button, row icon-button, footer CTA
 *   Popover      — sort dropdown, filter-options picker, row actions menu
 *   FilterInput  — search field + autosuggest Popover (composed primitive)
 *   ItemRow      — main settings-density list rows with controls
 *   EmptyState   — zero-matches placeholder
 *
 * Shell anatomy (oas-shell-* classes handle all layout):
 *   oas-shell-view-header  pinned top bar: title + actions
 *   oas-shell-view-body    scrollable content area
 *   oas-shell-view-footer  pinned bottom bar: input + action button
 */

import { html, reactive } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import { Button } from "../../components/Button/Button";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { FilterInput } from "../../components/FilterInput/FilterInput";
import { ItemRow } from "../../components/ItemRow";
import { Popover } from "../../components/Popover/Popover";

interface ExampleItem {
	id: string;
	label: string;
	note?: string;
}

const STUB_ITEMS: ExampleItem[] = [
	{ id: "1", label: "First item", note: "This is an example note." },
	{ id: "2", label: "Second item" },
	{ id: "3", label: "Third item", note: "Another note." },
	{ id: "4", label: "Fourth item" },
	{ id: "5", label: "Fifth item", note: "More content here." },
	{ id: "6", label: "Sixth item" },
	{ id: "7", label: "Seventh item", note: "Scroll to see this." },
	{ id: "8", label: "Eighth item" },
];

const SORTS = ["Name", "Recently updated", "Notes first"];
const ROW_ACTIONS = ["Rename", "Duplicate", "Delete"];
const FILTER_OPTIONS = ["All", "Has note", "No note"];

export function ExampleView(items: ExampleItem[] = STUB_ITEMS): ArrowExpression {
	const ui = reactive({
		sortOpen: false,
		sort: "Name",
		filterOpen: false,
		filterBy: "All",
		menuRow: null as string | null,
		query: "",
	});
	let sortAnchor: HTMLElement | null = null;
	let filterAnchor: HTMLElement | null = null;
	let rowAnchor: HTMLElement | null = null;

	// Derive the filtered list (query + filterBy combined).
	const filtered = (): ExampleItem[] => {
		const q = ui.query.trim().toLowerCase();
		const byNote =
			ui.filterBy === "Has note"
				? (i: ExampleItem) => !!i.note
				: ui.filterBy === "No note"
					? (i: ExampleItem) => !i.note
					: () => true;
		return items.filter((i) => byNote(i) && (!q || i.label.toLowerCase().includes(q)));
	};

	return html`
		<div class="oas-shell-view">

			<div class="oas-shell-view-header">
				<div class="oas-flex oas-items-center oas-justify-between oas-px-3 oas-py-2-1">
					<span class="oas-font-semibold oas-text-sm">Example View</span>
					<div class="oas-flex oas-items-center oas-gap-1">
						${Button({
							label: () => ui.sort,
							trailingIcon: "chevron-down",
							variant: "ghost",
							onClick: (e) => {
								sortAnchor = (e.target as HTMLElement).closest("button");
								ui.sortOpen = !ui.sortOpen;
							},
						})}
						${Button({ label: "New item", variant: "cta", onClick: () => {} })}
					</div>
				</div>
				${Popover({
					isOpen: () => ui.sortOpen,
					onDismiss: () => {
						ui.sortOpen = false;
					},
					position: { mode: "anchor", anchor: () => sortAnchor, placement: "bottom", align: "end" },
					header: "Sort by",
					width: "200px",
					variant: {
						kind: "list",
						items: () => SORTS,
						key: (s) => s,
						label: (s) => s,
						selected: (s) => s === ui.sort,
						onSelect: (s) => {
							ui.sort = s;
							ui.sortOpen = false;
						},
					},
				})}
			</div>

			<div class="oas-shell-view-body oas-py-2">
				<div class="oas-flex oas-items-center oas-gap-2 oas-px-3 oas-mb-2">

					<span class="oas-grow">
						${FilterInput({
							value: () => ui.query,
							onInput: (q) => {
								ui.query = q;
							},
							placeholder: "Filter items…",
							items: () => items,
							key: (i) => i.id,
							label: (i) => i.label,
							description: (i) => i.note,
							onSelect: (i) => {
								ui.query = i.label;
							},
						})}
					</span>

					${Button({
						label: () => (ui.filterBy === "All" ? "Filters" : ui.filterBy),
						trailingIcon: "chevron-down",
						variant: "ghost",
						onClick: (e) => {
							filterAnchor = (e.target as HTMLElement).closest("button");
							ui.filterOpen = !ui.filterOpen;
						},
					})}
					${Popover({
						isOpen: () => ui.filterOpen,
						onDismiss: () => {
							ui.filterOpen = false;
						},
						position: {
							mode: "anchor",
							anchor: () => filterAnchor,
							placement: "bottom",
							align: "end",
						},
						header: "Filter by",
						width: "180px",
						variant: {
							kind: "list",
							items: () => FILTER_OPTIONS,
							key: (f) => f,
							label: (f) => f,
							selected: (f) => f === ui.filterBy,
							onSelect: (f) => {
								ui.filterBy = f;
								ui.filterOpen = false;
							},
						},
					})}
				</div>

				${() =>
					filtered().length === 0
						? EmptyState({
								icon: "search",
								title: "No matches",
								description: "Try adjusting your filter or search.",
							})
						: ""}

				<div class="oas-px-3">
					${() =>
						filtered().map((item) =>
							ItemRow({
								name: item.label,
								description: item.note,
								control: Button({
									icon: "more",
									variant: "icon",
									ariaLabel: "Options",
									onClick: (e) => {
										rowAnchor = (e.target as HTMLElement).closest("button");
										ui.menuRow = ui.menuRow === item.id ? null : item.id;
									},
								}),
							}).key(item.id)
						)}
				</div>
			</div>

			${Popover({
				isOpen: () => ui.menuRow !== null,
				onDismiss: () => {
					ui.menuRow = null;
				},
				position: { mode: "anchor", anchor: () => rowAnchor, placement: "bottom", align: "end" },
				width: "160px",
				variant: {
					kind: "list",
					items: () => ROW_ACTIONS,
					key: (a) => a,
					label: (a) => a,
					onSelect: () => {
						ui.menuRow = null;
					},
				},
			})}

			<div class="oas-shell-view-footer">
				<div class="oas-flex oas-items-center oas-gap-2 oas-px-3 oas-py-2">
					<input type="text" class="search-input" placeholder="Quick add…" style="flex: 1;" />
					${Button({ label: "Add", variant: "cta", onClick: () => {} })}
				</div>
			</div>

		</div>
	`;
}
