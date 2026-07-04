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
			<code>${path}</code>
			<button class="oasbox-copy" @click="${() => copyText(path)}">Copy</button>
		</div>
	`;
}

/** Metadata panel: title, status, variant tabs, notes, paths, children.
 *  No rendered component — used for kind: "component" left panel. */
export function StoryPageDetails(story: DiscoveredStory, variantName: string): ArrowExpression {
	const variantNames = Object.keys(story.variants);
	const variant = story.variants[variantName];
	return html`
		<div class="oasbox-story">
			<div class="setting-item setting-item-heading">
				<div class="setting-item-info">
					<div class="setting-item-name">
						${story.title}
						${
							story.status === "live"
								? html`<span class="oas-badge is-live">live</span>`
								: html`<span class="oas-badge is-draft">draft</span>`
						}
					</div>
					${
						story.description
							? html`<div class="setting-item-description">${story.description}</div>`
							: ""
					}
				</div>
			</div>
			<div class="oasbox-story-meta">
				${pathRow("component", story.componentPath)}
				${pathRow("stories", story.storiesPath)}
			</div>
			<div class="oasbox-variants">
				${variantNames.map((name) => {
					const cls = name === variantName ? "oasbox-variant is-active" : "oasbox-variant";
					const href = `/components/${story.slug}?variant=${encodeURIComponent(name)}`;
					return html`<a class="${cls}" href="${href}">${name}</a>`;
				})}
			</div>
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

/** Full-pane view story — canvas fills view-content, no inline metadata panel.
 *  Variant bar appears only when the story has more than one variant. */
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
