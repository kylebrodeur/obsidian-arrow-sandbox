import type { ArrowExpression } from "@arrow-js/core";
import { html, reactive } from "@arrow-js/core";
import { SearchField } from "../../src/components/SearchField/SearchField";
import { defineStories } from "../../tools/viewer/stories";

// Mimic the popover box so the full-width field reads in context.
const inBox = (content: ArrowExpression): ArrowExpression =>
	html`<div
		style="width: 260px; border: 1px solid var(--background-modifier-border); border-radius: var(--radius-m); overflow: hidden; background: var(--background-primary);"
	>
		${content}
	</div>`;

export default defineStories({
	title: "Structural / SearchField",
	description:
		"Filter input row for lists and menus. Optional leading back/close nav button. A standalone primitive — usable anywhere a search box is needed, not only in a popover.",
	status: "live",
	componentPath: "src/components/SearchField/SearchField.ts",
	decorator: inBox,
	variants: {
		plain: {
			render: () => {
				const s = reactive({ q: "" });
				return SearchField({
					value: () => s.q,
					onInput: (v) => {
						s.q = v;
					},
					placeholder: "Search models…",
				});
			},
			notes: "Just the input — the baseline filter field.",
		},
		with_nav_back: {
			render: () => {
				const s = reactive({ q: "" });
				return SearchField({
					value: () => s.q,
					onInput: (v) => {
						s.q = v;
					},
					placeholder: "Search tools…",
					nav: { kind: "back", onClick: () => {} },
				});
			},
			notes: "Leading ‹ back button — returns to a parent menu (submenu pattern).",
		},
		with_nav_close: {
			render: () => {
				const s = reactive({ q: "" });
				return SearchField({
					value: () => s.q,
					onInput: (v) => {
						s.q = v;
					},
					placeholder: "Search…",
					nav: { kind: "close", onClick: () => {} },
				});
			},
			notes: "Leading ✕ close button — dismisses the popover.",
		},
	},
});
