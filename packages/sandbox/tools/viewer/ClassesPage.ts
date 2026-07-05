import { component, html, reactive } from "@arrow-js/core";
import { copyText } from "./StoryPage";
import { classGroups } from "./obsidian-classes";
import { previewState, setPreview } from "./referencePreview";

const state = reactive({ query: "" });

const totalClasses = classGroups.reduce((n, group) => n + group.entries.length, 0);

export const ClassesPage = component(() => {
	return html`
		<div class="oasbox-reference">
			<div class="setting-item setting-item-heading">
				<div class="setting-item-info">
					<div class="setting-item-name">Obsidian classes (${String(totalClasses)})</div>
					<div class="setting-item-description">
						Curated pattern classes worth leveraging. Click Preview to render one live against app.css.
					</div>
				</div>
			</div>
			<input
				class="oasbox-filter"
				type="search"
				placeholder="Filter classes…"
				.value="${() => state.query}"
				@input="${(e: Event) => {
					state.query = (e.target as HTMLInputElement).value;
				}}"
			/>
			${() => {
				const q = state.query.trim().toLowerCase();
				const groups =
					q === ""
						? classGroups
						: classGroups
								.map((group) => ({
									...group,
									entries: group.entries.filter(
										(entry) =>
											entry.className.toLowerCase().includes(q) ||
											group.label.toLowerCase().includes(q) ||
											entry.whenToUse.toLowerCase().includes(q)
									),
								}))
								.filter((group) => group.entries.length > 0);
				return groups.map((group) =>
					html`
					<div class="oasbox-class-group">
						<div class="oasbox-class-group-header">
							<div class="vertical-tab-header-group-title">
								${group.label} (${String(group.entries.length)})
							</div>
							${
								group.docs
									? html`<a
										class="oasbox-class-docs-link"
										href="${group.docs}"
										target="_blank"
										rel="noopener noreferrer"
									>docs ↗</a>`
									: html``
							}
						</div>
						${group.entries.map((entry) => {
							const key = `${group.label}:${entry.className}`;
							return html`
								<div class="${() => `oasbox-class-entry${previewState.key === key ? " is-active" : ""}`}">
									<div class="oasbox-class-head">
										<code>${entry.className}</code>
										<button class="oasbox-copy" @click="${() => copyText(entry.className)}">Copy</button>
										<button
											class="${() => `oasbox-preview${previewState.key === key ? " is-active" : ""}`}"
											@click="${() => setPreview(key, entry.className, entry.preview)}"
										>Preview</button>
									</div>
									<div class="oasbox-class-desc">${entry.whenToUse}</div>
								</div>
							`.key(key);
						})}
					</div>
				`.key(group.label)
				);
			}}
		</div>
	`;
});
