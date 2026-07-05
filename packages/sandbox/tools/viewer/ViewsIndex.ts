import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import { stories, storyPath } from "./discovery";

/**
 * Index page for all kind: "view" stories. Mirrors ComponentsIndex for views.
 */
export function ViewsIndex(): ArrowExpression {
	const views = stories.filter((s) => s.kind === "view");

	if (views.length === 0) {
		return html`
			<div class="oasbox-settings">
				<div class="setting-item setting-item-heading">
					<div class="setting-item-info">
						<div class="setting-item-name">Views</div>
						<div class="setting-item-description">
							No view stories found. Create a
							<code>*.stories.ts</code>
							file under
							<code>stories/views/</code>
							to register a view.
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
					<div class="setting-item-name">Views</div>
					<div class="setting-item-description">
						${views.length} ${views.length === 1 ? "view" : "views"} — click to open.
					</div>
				</div>
			</div>
			${views.map((story) => {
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
