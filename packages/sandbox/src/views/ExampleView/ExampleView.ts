/**
 * ExampleView — a fuller reference for a new Obsidian plugin view.
 *
 * Shows header + scrollable list body + pinned footer input, matching the
 * ChatView shell pattern from pi-vault-mind. Duplicate this folder, rename
 * ExampleView → YourView everywhere, and replace the stub content.
 *
 * Shell anatomy (oas-shell-* classes handle all layout — no flex CSS to write):
 *   oas-shell-view-header  pinned top bar: title + actions
 *   oas-shell-view-body    scrollable content area
 *   oas-shell-view-footer  pinned bottom bar: input + action button
 */

import { html } from "@arrow-js/core";
import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";
import { EmptyState } from "../../components/EmptyState/EmptyState";

/** Stub item type — replace with your real data model. */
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

function ItemRow(item: ExampleItem): ArrowTemplate {
	return html`
		<div class="setting-item">
			<div class="setting-item-info">
				<div class="setting-item-name">${item.label}</div>
				${item.note ? html`<div class="setting-item-description">${item.note}</div>` : ""}
			</div>
			<div class="setting-item-control">
				<button class="clickable-icon" aria-label="Options">⋯</button>
			</div>
		</div>
	`;
}

export function ExampleView(items: ExampleItem[] = STUB_ITEMS): ArrowExpression {
	return html`
		<div class="oas-shell-view">

			<div class="oas-shell-view-header">
				<div class="oas-flex oas-items-center oas-justify-between oas-px-3 oas-py-2-1">
					<span class="oas-font-semibold oas-text-sm">Example View</span>
					<div class="oas-flex oas-gap-1">
						<button class="clickable-icon" aria-label="Filter">⊟</button>
						<button class="mod-cta" style="font-size: var(--font-ui-smaller);">New item</button>
					</div>
				</div>
			</div>

			<div class="oas-shell-view-body oas-px-3 oas-py-2">
				${
					items.length === 0
						? EmptyState({
								icon: "file",
								title: "No items yet",
								description: "Create your first item to get started.",
								action: { label: "New item", onClick: () => {} },
							})
						: ""
				}
				${items.map((item) => ItemRow(item))}
			</div>

			<div class="oas-shell-view-footer">
				<div class="oas-flex oas-items-center oas-gap-2 oas-px-3 oas-py-2">
					<input
						type="text"
						class="search-input"
						placeholder="Quick add…"
						style="flex: 1;"
					/>
					<button class="mod-cta" aria-label="Add">+</button>
				</div>
			</div>

		</div>
	`;
}
