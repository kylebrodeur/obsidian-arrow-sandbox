import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import { ItemRow } from "../../src/components/ItemRow";
import { stories, storyPath } from "./discovery";

export function ComponentsIndex(): ArrowExpression {
	const components = stories.filter((s) => s.kind === "component");

	if (components.length === 0) {
		return html`
			<div class="oas-shell-view">
				<div class="oas-shell-view-header oas-flex oas-items-center oas-px-3">
					<span class="oas-font-medium">Components</span>
				</div>
				<div class="oas-shell-view-body oas-px-3 oas-py-2">
					<div class="setting-item-description">
						No component stories found. Create a
						<code>*.stories.ts</code>
						file under
						<code>stories/components/</code>
						to register a component.
					</div>
				</div>
			</div>
		`;
	}
	return html`
		<div class="oas-shell-view">
			<div class="oas-shell-view-header oas-flex oas-items-center oas-px-3">
				<span class="oas-font-medium">Components (${String(components.length)})</span>
			</div>
			<div class="oas-shell-view-body oas-px-3 oas-py-2">
				${components.map((story) => {
					const path = storyPath(story);
					const badge =
						story.status === "live"
							? html`<span class="oas-badge is-live">live</span>`
							: html`<span class="oas-badge is-draft">draft</span>`;
					return ItemRow({
						name: html`<a href="${path}">${story.title}</a> ${badge}`,
						description: story.description || undefined,
						control: html`<a class="mod-cta oasbox-open-link" href="${path}">Open →</a>`,
					}).key(story.slug);
				})}
			</div>
		</div>
	`;
}
