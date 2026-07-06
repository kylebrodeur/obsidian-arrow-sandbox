import { html } from "@arrow-js/core";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Views / Readable-Width View",
	description:
		"Note/document view at readable line width. Full-bleed header + footer with the body content capped at --file-line-width via oas-readable-width. Copy this for any editor- or reader-style view; scaffold with `pnpm create:view <Name> --editor`.",
	status: "live",
	kind: "view",
	readableWidth: true,
	componentPath: "src/utilities.css",
	variants: {
		default: {
			render: () => html`
				<div class="oas-shell-view" style="min-height: 420px;">
					<div class="oas-shell-view-header" style="padding: var(--size-4-2) var(--size-4-3); background: var(--background-secondary); border-bottom: 1px solid var(--background-modifier-border);">
						Editor header (title, actions) — spans the full pane
					</div>
					<div class="oas-shell-view-body">
						<div class="oas-readable-width">
							<h1>Document title</h1>
							<p>
								The body content is capped at Obsidian's readable line width
								(<code>--file-line-width</code>, 700px) and centered — the same
								measure the markdown editor uses. Header and footer stay full-bleed.
							</p>
							${Array.from({ length: 4 }, (_, i) =>
								html`<p>
									Paragraph ${i + 1}. Long-form prose stays comfortable to read
									because the line length never exceeds the readable measure, no
									matter how wide the pane is dragged. Resize the panel to see the
									column stay put while the chrome fills the width.
								</p>`.key(i)
							)}
						</div>
					</div>
					<div class="oas-shell-view-footer" style="padding: var(--size-4-2) var(--size-4-3);">
						Editor footer (word count, status) — spans the full pane
					</div>
				</div>
			`,
			notes:
				"Full-bleed header and footer with the body capped at readable line width and centered — the standard editor/reader layout.",
		},
		body_only: {
			render: () => html`
				<div class="oas-shell-view" style="min-height: 420px;">
					<div class="oas-shell-view-body">
						<div class="oas-readable-width">
							<h1>Reader view</h1>
							<p>
								Body only — no header or footer. Content is centered at readable
								line width, ideal for a distraction-free reader or preview pane.
							</p>
						</div>
					</div>
				</div>
			`,
			notes:
				"Body only at readable width, with no header or footer — a distraction-free reader or preview pane.",
		},
	},
});
