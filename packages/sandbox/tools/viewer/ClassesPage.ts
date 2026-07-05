import { component, html } from "@arrow-js/core";
import { copyText } from "./StoryPage";
import { classGroups } from "./obsidian-classes";

export const ClassesPage = component(() => {
	return html`
		<div class="oasbox-reference">
			<div class="setting-item setting-item-heading">
				<div class="setting-item-info">
					<div class="setting-item-name">Obsidian classes</div>
					<div class="setting-item-description">
						Curated pattern classes worth leveraging, rendered live against app.css.
					</div>
				</div>
			</div>
			${classGroups.map(
				(group) => html`
				<div class="oasbox-class-group">
					<div class="oasbox-class-group-header">
						<div class="vertical-tab-header-group-title">${group.label}</div>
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
					${group.entries.map(
						(entry) => html`
						<div class="oasbox-class-entry">
							<div class="oasbox-class-head">
								<code>${entry.className}</code>
								<button class="oasbox-copy" @click="${() => copyText(entry.className)}">Copy</button>
							</div>
							<div class="oasbox-class-when">${entry.whenToUse}</div>
							<div class="oasbox-class-preview">${entry.preview()}</div>
						</div>
					`
					)}
				</div>
			`
			)}
		</div>
	`;
});
