import { reactive } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";

/**
 * Shared reactive state for the Preview-in-canvas feature on reference pages
 * (ClassesPage and TokensPage). Clicking a "Preview" button pins a live
 * example in the right-side canvas. Only one entry is pinned at a time.
 *
 * Module-level so both the list panel and the canvas component share the same
 * reactive object without prop-drilling.
 */
export const previewState = reactive({
	key: null as string | null,
	label: "" as string,
	render: null as null | (() => ArrowExpression),
});

export function setPreview(key: string, label: string, render: () => ArrowExpression): void {
	previewState.key = key;
	previewState.label = label;
	previewState.render = render;
}
