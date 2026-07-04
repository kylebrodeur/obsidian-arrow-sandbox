/**
 * ExampleView — reference shell for a new Obsidian plugin view.
 *
 * Duplicate this folder, rename ExampleView → YourView everywhere,
 * and replace the stub content. The oas-shell-* classes in utilities.css
 * handle all flex/overflow layout so you never write that CSS yourself.
 *
 * Shell anatomy (mirrors the ChatView pattern):
 *   oas-shell-view         root — flex column, height 100%, overflow hidden
 *   oas-shell-view-header  pinned top bar (breadcrumbs, actions, title)
 *   oas-shell-view-body    scrollable content area (flex-1, min-height 0)
 *   oas-shell-view-footer  pinned bottom bar (composer, status, actions)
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

			<div class="oas-shell-view-body">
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
				<div class="oas-flex oas-items-center oas-px-3 oas-py-2">
					<span class="oas-text-xs oas-text-muted">${items.length} item${items.length === 1 ? "" : "s"}</span>
				</div>
			</div>
		</div>
	`;
}
