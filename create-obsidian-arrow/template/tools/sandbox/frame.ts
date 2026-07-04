import { html } from "@arrow-js/core";
import type { ArrowExpression, ArrowTemplate } from "@arrow-js/core";

/**
 * Wraps a route view in an Obsidian workspace-leaf shell so the sandbox looks
 * like a real side-panel view. Uses Obsidian's own layout classes
 * (.workspace-leaf, .view-header, .view-content) so the chrome is styled by
 * app.css. Width is driven by reactive layout state (toolbar slider / presets /
 * the edge drag handle); height fills the stage.
 *
 * The view-header here mirrors what a real Obsidian plugin's ItemView header
 * looks like — just the title. Global sandbox controls (home, theme, panel
 * width) live in the top toolbar instead.
 *
 * Sandbox chrome only — the route view mounted inside is what ports to a plugin.
 */
export const Frame = (title: string, content: ArrowExpression): ArrowTemplate => html`
	<div class="workspace-leaf oasbox-frame">
		<div class="workspace-leaf-content" data-type="arrow-sandbox">
			<div class="view-header">
				<div class="view-header-title-container">
					<div class="view-header-title">${title}</div>
				</div>
			</div>
			<div class="view-content oasbox-view-content">${content}</div>
		</div>
	</div>
`;
