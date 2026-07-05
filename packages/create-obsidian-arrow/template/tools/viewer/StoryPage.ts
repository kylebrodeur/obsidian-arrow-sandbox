import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import type { DiscoveredStory } from "./discovery";
import { findStory } from "./discovery";

export function copyText(text: string): void {
	void navigator.clipboard?.writeText(text);
}

function pathRow(label: string, path: string): ArrowExpression {
	return html`
		<div class="oasbox-story-path">
			<span class="oasbox-path-label">${label}</span>
			<code class="oasbox-path-code" title="${path}">${path}</code>
			<button class="oasbox-copy" @click="${() => copyText(path)}">Copy</button>
		</div>
	`;
}

/** Metadata panel: story info, references, variants, notes, children.
 *  Sections are visually separated with labels. Used as the left details pane for
 *  both component and view stories. */
export function StoryPageDetails(story: DiscoveredStory, variantName: string): ArrowExpression {
	const variantNames = Object.keys(story.variants);
	const variant = story.variants[variantName];
	const badge =
		story.status === "live"
			? html`<span class="oas-badge is-live">live</span>`
			: html`<span class="oas-badge is-draft">draft</span>`;

	return html`
		<div class="oasbox-story">
			<div class="oasbox-story-header">
				<div class="oasbox-story-title">${story.title} ${badge}</div>
				${story.description ? html`<div class="oasbox-story-desc">${story.description}</div>` : ""}
			</div>
			<div class="oasbox-story-section">
				<div class="oasbox-section-label">References</div>
				${pathRow("component", story.componentPath)}
				${pathRow("stories", story.storiesPath)}
			</div>
			${
				variantNames.length > 1
					? html`<div class="oasbox-story-section">
						<div class="oasbox-section-label">Variants</div>
						<div class="oasbox-variants">
							${variantNames.map((name) => {
								const cls = name === variantName ? "oasbox-variant is-active" : "oasbox-variant";
								const href = `/components/${story.slug}?variant=${encodeURIComponent(name)}`;
								return html`<a class="${cls}" href="${href}">${name}</a>`;
							})}
						</div>
					</div>`
					: ""
			}

			${variant?.notes ? html`<div class="oasbox-story-notes">${variant.notes}</div>` : ""}
			${
				story.children.length > 0
					? html`<div class="oasbox-story-children">
						${story.children.map((slug) => {
							const child = findStory(slug);
							const childHref = `/components/${slug}`;
							return child
								? html`<a class="oasbox-child" href="${childHref}">${child.title} →</a>`
								: html`<span class="oasbox-child-missing">${slug} (missing story)</span>`;
						})}
					</div>`
					: ""
			}
		</div>
	`;
}

/** Rendered component only — decorator applied if present.
 *  Used for kind: "component" canvas area. */
export function StoryPageCanvas(story: DiscoveredStory, variantName: string): ArrowExpression {
	const variant = story.variants[variantName];
	const rendered = variant
		? variant.render()
		: html`<div class="oasbox-story-missing">No variant "${variantName}" — pick one above.</div>`;
	return story.decorator ? story.decorator(rendered) : rendered;
}

/** @deprecated Use StoryPageDetails + StoryPageCanvas via the router's viewCanvas flag instead. */
export function StoryPageView(story: DiscoveredStory, variantName: string): ArrowExpression {
	const variantNames = Object.keys(story.variants);
	const hasMultiple = variantNames.length > 1;
	return html`
		${
			hasMultiple
				? html`<div class="oasbox-view-variant-bar">
					${variantNames.map((name) => {
						const cls = name === variantName ? "oasbox-variant is-active" : "oasbox-variant";
						const href = `/components/${story.slug}?variant=${encodeURIComponent(name)}`;
						return html`<a class="${cls}" href="${href}">${name}</a>`;
					})}
				</div>`
				: ""
		}
		<div class="oasbox-story-view">
			${StoryPageCanvas(story, variantName)}
		</div>
	`;
}
