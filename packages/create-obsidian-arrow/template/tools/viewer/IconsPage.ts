import { component, html, reactive } from "@arrow-js/core";
import { iconNames, iconSvg } from "../../src/components/icons";
import { iconPreviewState } from "./iconPreview";
import { copyText } from "./StoryPage";

const state = reactive({ query: "" });

/**
 * Icons reference page — searchable grid of all registered Lucide icons.
 * Clicking an icon selects it for the preview canvas; "Copy" copies the name.
 * Sandbox chrome only — not ported.
 *
 * Note: custom icons for Obsidian should follow the Icon Design Principles:
 * https://github.com/lucide-icons/lucide/blob/main/CONTRIBUTING.md
 * Templates for Figma/Illustrator/Inkscape are available in that repo.
 */
export const IconsPage = component(() => {
	const all = iconNames();

	return html`
		<div class="oasbox-reference oasbox-icons-page">
			<div class="oasbox-section-label" style="margin-bottom: var(--size-4-2);">
				Icons
				<span class="oasbox-icons-count">${() => {
					const q = state.query.trim().toLowerCase();
					const n = q ? all.filter((n) => n.includes(q)).length : all.length;
					return ` (${n})`;
				}}</span>
			</div>
			<p class="setting-item-description" style="margin-bottom: var(--size-4-3);">
				Lucide icons — used via <code>icon("name")</code> in Arrow templates.
				Click to preview and copy. All respect Obsidian's <code>--icon-*</code> CSS tokens.
			</p>

			<input
				type="text"
				class="oasbox-icons-search"
				placeholder="Filter icons…"
				.value="${() => state.query}"
				@input="${(e: Event) => {
					state.query = (e.target as HTMLInputElement).value;
				}}"
			/>

			<div class="oasbox-icon-grid">
				${() => {
					const q = state.query.trim().toLowerCase();
					const names = q ? all.filter((n) => n.includes(q)) : all;
					return names.map((name) =>
						html`<div
							class="${() =>
								iconPreviewState.selected === name
									? "oasbox-icon-cell is-active"
									: "oasbox-icon-cell"}"
							@click="${() => {
								iconPreviewState.selected = name;
							}}"
						>
							<span
								class="oasbox-icon-cell-glyph"
								.innerHTML="${() => iconSvg(name)}"
							></span>
							<span class="oasbox-icon-cell-name">${name}</span>
							<button
								class="oasbox-copy"
								@click="${(e: Event) => {
									e.stopPropagation();
									copyText(name);
								}}"
							>Copy</button>
						</div>`.key(name)
					);
				}}
			</div>
		</div>
	`;
});
