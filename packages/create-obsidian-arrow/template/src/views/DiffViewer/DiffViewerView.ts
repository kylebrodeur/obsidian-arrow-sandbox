/**
 * DiffViewerView — full-pane editor view wrapping the DiffViewer component.
 *
 * Shell anatomy:
 *   oas-shell-view-header   pinned header: file labels + accept/reject actions
 *   oas-diff-view-labels    per-pane filename labels (original | modified)
 *   oas-diff-view-body      fills remaining height; CM6 handles internal scroll
 *
 * Duplicate this folder, rename DiffViewerView → YourDiffView, and wire in
 * your real file content. The oas-shell-* classes handle the flex layout.
 */

import type { ArrowExpression } from "@arrow-js/core";
import { html } from "@arrow-js/core";
import { DiffViewer } from "../../components/DiffViewer/DiffViewer";
import "./DiffViewerView.css";

export interface DiffViewerViewOptions {
	original: string;
	modified: string;
	originalLabel?: string;
	modifiedLabel?: string;
}

export function DiffViewerView({
	original,
	modified,
	originalLabel = "Original",
	modifiedLabel = "Modified",
}: DiffViewerViewOptions): ArrowExpression {
	return html`
		<div class="oas-shell-view">
			<div class="oas-shell-view-header">
				<div class="oas-flex oas-items-center oas-justify-between oas-px-3 oas-py-2-1">
					<span class="oas-font-semibold oas-text-sm">Changes</span>
					<div class="oas-flex oas-gap-2">
						<button class="mod-cta" style="font-size: var(--font-ui-smaller);">Accept all</button>
						<button class="mod-destructive" style="font-size: var(--font-ui-smaller);">Reject all</button>
					</div>
				</div>
			</div>

			<div class="oas-diff-view-labels">
				<div class="oas-diff-view-label">${originalLabel}</div>
				<div class="oas-diff-view-label">${modifiedLabel}</div>
			</div>

			<div class="oas-diff-view-body">
				${DiffViewer({ original, modified })}
			</div>
		</div>
	`;
}
