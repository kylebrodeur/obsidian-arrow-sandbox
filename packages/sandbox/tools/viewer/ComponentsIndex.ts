import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import { stories, storyPath } from "./discovery";

export function ComponentsIndex(): ArrowExpression {
	const components = stories.filter((s) => s.kind === "component");

	if (components.length === 0) {
		return html`
			<div class="oasbox-settings">
				<div class="setting-item setting-item-heading">
					<div class="setting-item-info">
						<div class="setting-item-name">Components</div>
						<div class="setting-item-description">
							No component stories found. Create a
							<code>*.stories.ts</code>
							file under
							<code>stories/components/</code>
							to register a component.
						</div>
					</div>
				</div>
			</div>
		`;
	}
	return html`
		<div class="oasbox-settings">
			<div class="setting-item setting-item-heading">
				<div class="setting-item-info">
					<div class="setting-item-name">Components</div>
					<div class="setting-item-description">
						${components.length} ${components.length === 1 ? "component" : "components"} — click to open.
					</div>
				</div>
			</div>
			${components.map((story) => {
				const path = storyPath(story);
				const badge =
					story.status === "live"
						? html`<span class="oas-badge is-live">live</span>`
						: html`<span class="oas-badge is-draft">draft</span>`;
				return html`
					<div class="setting-item">
						<div class="setting-item-info">
							<div class="setting-item-name">
								<a href="${path}">${story.title}</a> ${badge}
							</div>
							${
								story.description
									? html`<div class="setting-item-description">${story.description}</div>`
									: ""
							}
						</div>
						<div class="setting-item-control">
							<a class="mod-cta oasbox-open-link" href="${path}">Open →</a>
						</div>
					</div>
				`.key(story.slug);
			})}
		</div>
	`;
}
