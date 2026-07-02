import type { ArrowExpression } from "@arrow-js/core";
import { markdown } from "@codemirror/lang-markdown";
import { MergeView } from "@codemirror/merge";
import { EditorState } from "@codemirror/state";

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
 * Arrow's ArrowExpression type doesn't include Node but accepts it at runtime.
 * The cast is intentional — CM6 manages its own DOM and Arrow inserts it as-is.
 */
export function DiffViewer(options: DiffViewerOptions): ArrowExpression {
	const el = document.createElement("div");
	el.className = "oas-diff-viewer";

	new MergeView({
		a: {
			doc: options.original,
			extensions: [markdown(), EditorState.readOnly.of(true)],
		},
		b: {
			doc: options.modified,
			extensions: [markdown(), EditorState.readOnly.of(true)],
		},
		parent: el,
		orientation: options.orientation ?? "a-b",
		highlightChanges: true,
		collapseUnchanged: { margin: 3, minSize: 4 },
	});

	// biome-ignore lint/suspicious/noExplicitAny: Arrow accepts Node at runtime; type doesn't include it
	return el as unknown as ArrowExpression;
}
