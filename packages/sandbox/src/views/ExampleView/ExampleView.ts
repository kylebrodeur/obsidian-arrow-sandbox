/**
 * ExampleView — a fuller reference for a new Obsidian plugin view.
 *
 * Demonstrates the full structural primitive set in one view:
 *   Button     — header sort trigger, row icon-button, footer CTA
 *   Popover    — sort dropdown, per-row actions menu
 *   SearchField — body filter input
 *   ListItem   — compact pinned-items section
 *   SectionLabel — "Pinned" + "All items" group captions
 *   ItemRow    — main settings-density list rows with controls
 *   EmptyState — zero-items placeholder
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
import { ItemRow } from "../../components/ItemRow";
import { ListItem } from "../../components/ListItem/ListItem";
import { Popover } from "../../components/Popover/Popover";
import { SearchField } from "../../components/SearchField/SearchField";
import { SectionLabel } from "../../components/SectionLabel/SectionLabel";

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

const PINNED = ["First item", "Third item"];
const SORTS = ["Name", "Recently updated", "Notes first"];
const ROW_ACTIONS = ["Rename", "Duplicate", "Delete"];

export function ExampleView(items: ExampleItem[] = STUB_ITEMS): ArrowExpression {
	const ui = reactive({
		sortOpen: false,
		sort: "Name",
		menuRow: null as string | null,
		filter: "",
	});
	let sortAnchor: HTMLElement | null = null;
	let rowAnchor: HTMLElement | null = null;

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
				${SearchField({
					value: () => ui.filter,
					onInput: (q) => {
						ui.filter = q;
					},
					placeholder: "Filter items…",
				})}

				${
					/* Pinned section — stable slot; hidden by returning "" when filtering.
				     Arrow handles "" vs template reliably as long as the slot's own
				     template shape doesn't change between re-runs. */ ""
				}
				${() => {
					const q = ui.filter.trim().toLowerCase();
					return q
						? ""
						: html`${SectionLabel("Pinned")}${PINNED.map((label) =>
								ListItem({ label, onClick: () => {} }).key(`pinned:${label}`)
							)}${SectionLabel("All items")}`;
				}}

				${/* Empty state — shown only when filter matches nothing. */ ""}
				${() => {
					const q = ui.filter.trim().toLowerCase();
					const filtered = q ? items.filter((i) => i.label.toLowerCase().includes(q)) : items;
					return filtered.length === 0
						? EmptyState({
								icon: "search",
								title: "No matches",
								description: `Nothing matched "${ui.filter}".`,
							})
						: "";
				}}

				${/* Filtered rows — stable outer div; the array inside updates reactively. */ ""}
				<div class="oas-px-3">
					${() => {
						const q = ui.filter.trim().toLowerCase();
						const filtered = q ? items.filter((i) => i.label.toLowerCase().includes(q)) : items;
						return filtered.map((item) =>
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
						);
					}}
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
