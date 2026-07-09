import type { ArrowTemplate } from "@arrow-js/core";
import { html } from "@arrow-js/core";
import { markdown } from "@codemirror/lang-markdown";
import { MergeView } from "@codemirror/merge";
import { EditorState } from "@codemirror/state";
import "./DiffViewer.css";

export interface DiffViewerOptions {
	original: string;
	modified: string;
	/** Which side shows original (a) and which shows modified (b). Default: a-b */
	orientation?: "a-b" | "b-a";
}

/**
 * CodeMirror 6 MergeView — side-by-side diff using the same CM6 engine as
 * Obsidian's editor. Obsidian's app.css styles .cm-* classes automatically,
 * so this looks native without additional theming.
 *
 * Arrow.js 1.x only handles ArrowTemplate/component/array in expressions —
 * raw Node insertion isn't supported. We render a placeholder via html`` and
 * mount the CM6 MergeView into it after Arrow commits the DOM.
 *
 * requestAnimationFrame (not queueMicrotask) is required here: CSS flex layout
 * is calculated by the rendering engine, not during microtask execution. CM6
 * reads the container's offsetHeight at mount time — if flex hasn't painted yet
 * it gets 0, and the editor renders at a fixed fallback height instead of
 * filling its container.
 */
export function DiffViewer(options: DiffViewerOptions): ArrowTemplate {
	// Unique attribute so we can locate the container after Arrow mounts it.
	const key = Math.random().toString(36).slice(2, 10);

	requestAnimationFrame(() => {
		const container = document.querySelector(`[data-diff="${key}"]`);
		if (!container) return;
		container.removeAttribute("data-diff");
		new MergeView({
			a: {
				doc: options.original,
				extensions: [markdown(), EditorState.readOnly.of(true)],
			},
			b: {
				doc: options.modified,
				extensions: [markdown(), EditorState.readOnly.of(true)],
			},
			parent: container,
			orientation: options.orientation ?? "a-b",
			highlightChanges: true,
			collapseUnchanged: { margin: 3, minSize: 4 },
		});
	});

	return html`<div class="oas-diff-viewer" data-diff="${key}"></div>`;
}
