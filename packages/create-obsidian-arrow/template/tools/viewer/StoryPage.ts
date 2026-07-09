import type { ArrowExpression } from "@arrow-js/core";
import { html } from "@arrow-js/core";
import { ItemRow } from "../../src/components/ItemRow";
import type { DiscoveredStory } from "./discovery";
import { findStory, storyPath } from "./discovery";

export function copyText(text: string): void {
	void navigator.clipboard?.writeText(text);
}

/** Humanize a variant key into a proper display name: `body_only` → "Body only". */
function humanize(key: string): string {
	const words = key.replace(/[_-]+/g, " ").trim();
	return words.charAt(0).toUpperCase() + words.slice(1);
}

function pathRow(label: string, path: string): ArrowExpression {
	return html`
		<div class="oasbox-story-path">
			<span class="oasbox-path-label">${label}</span>
			<code class="oasbox-path-code" title="${path}">${path}</code>
			<button class="oasbox-copy" title="Copy path to open in your editor" @click="${() => copyText(path)}">Copy</button>
		</div>
	`;
}

/** Human label + one-line explainer for how this story is presented in the
 *  sandbox, derived from kind + fill/readableWidth. Mirrors the runtime model so
 *  the viewer documents itself. */
function presentationMeta(story: DiscoveredStory): { label: string; hint: string } {
	if (story.kind === "component") {
		return {
			label: "Component",
			hint: "Embedded UI — rendered centered in a canvas that fills the stage. Lives inside a View.",
		};
	}
	if (story.readableWidth) {
		return {
			label: "View · readable width",
			hint: "Fills the pane like a leaf; body capped at --file-line-width (~700px) and centered — Obsidian's readable line length.",
		};
	}
	if (story.fill) {
		return {
			label: "View · fill",
			hint: "Fills the full pane width like a real leaf — for editor/diff/canvas views. No pane-width control.",
		};
	}
	return {
		label: "View · fixed pane",
		hint: "Opens at the standard side-panel width. Drag the Pane-width control to test other sizes.",
	};
}

/** Metadata pane: story info, references, variants (with per-variant notes), children.
 *  Sections are visually separated with labels. Used as the left details pane for
 *  both component and view stories. */
export function StoryPageDetails(story: DiscoveredStory, variantName: string): ArrowExpression {
	const variantNames = Object.keys(story.variants);
	const badge =
		story.status === "live"
			? html`<span class="oas-badge is-live" title="Production-ready">live</span>`
			: html`<span class="oas-badge is-draft" title="Still in development">draft</span>`;
	const meta = presentationMeta(story);
	const backHref = story.kind === "view" ? "/views" : "/components";
	const backLabel = story.kind === "view" ? "Views" : "Components";

	return html`
		<div class="oasbox-story">
			<div class="oasbox-story-header">
				<a class="oasbox-story-back" href="${backHref}" title="${`Back to ${backLabel}`}">← ${backLabel}</a>
				<div class="oasbox-story-title">${story.title} ${badge}</div>
				<div class="oasbox-story-meta">
					<span class="oasbox-meta-chip" title="${meta.hint}">${meta.label}</span>
				</div>
				${story.description ? html`<div class="oasbox-story-desc">${story.description}</div>` : ""}
				<div class="oasbox-story-meta-hint">${meta.hint}</div>
			</div>
			<div class="oasbox-story-section">
				<div class="oasbox-section-label">References</div>
				<div class="oasbox-section-hint">Where this lives. Copy a path to open it in your editor.</div>
				${pathRow("component", story.componentPath)}
				${pathRow("stories", story.storiesPath)}
			</div>
			${
				variantNames.length > 1
					? html`<div class="oasbox-story-section">
						<div class="oasbox-section-label">Variants</div>
						<div class="oasbox-section-hint">Click to switch — each is a separate render of this story.</div>
						<div class="oasbox-variant-list">
							${variantNames.map((name) => {
								const active = name === variantName;
								const btnCls = active ? "oasbox-variant-switch is-active" : "oasbox-variant-switch";
								const href = `${storyPath(story)}?variant=${encodeURIComponent(name)}`;
								const notes = story.variants[name]?.notes;
								return ItemRow({
									name: html`${humanize(name)}<code class="oasbox-variant-key">${name}</code>`,
									description: notes ?? undefined,
									control: html`<a class="${btnCls}" href="${href}">${active ? "Active" : "View"}</a>`,
								}).key(name);
							})}
						</div>
					</div>`
					: ""
			}
			${
				story.children.length > 0
					? html`<div class="oasbox-story-section">
						<div class="oasbox-section-label">Sub-components</div>
						<div class="oasbox-section-hint">Pieces this story composes — drill in to inspect each.</div>
						<div class="oasbox-story-children">
						${story.children.map((slug) => {
							const child = findStory(slug);
							const childHref = child ? storyPath(child) : `/components/${slug}`;
							return child
								? html`<a class="oasbox-child" href="${childHref}">${child.title} →</a>`
								: html`<span class="oasbox-child-missing">${slug} (missing story)</span>`;
						})}
						</div>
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
