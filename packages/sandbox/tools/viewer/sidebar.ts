import type { ArrowExpression } from "@arrow-js/core";
import { html } from "@arrow-js/core";
import { icon } from "../../src/components/icons";
import { chromeState, startSidebarResize, toggleSidebarCollapsed } from "../sandbox/layout";

/**
 * Viewer navigation sidebar. Sandbox chrome — never ports to a plugin.
 */

function navClass(active: boolean): string {
	return active
		? "vertical-tab-nav-item oasbox-nav-item is-active"
		: "vertical-tab-nav-item oasbox-nav-item";
}

export function ViewerSidebar(activePath: string): ArrowExpression {
	const onComponents = activePath.startsWith("/components");
	const onViews = activePath.startsWith("/views");
	return html`
		<nav
			class="${() => `oasbox-sidebar${chromeState.sidebarCollapsed ? " is-collapsed" : ""}`}"
			style="${() => (chromeState.sidebarCollapsed ? "" : `flex-basis:${chromeState.sidebarWidth}px`)}"
		>
			<button
				class="oasbox-sidebar-toggle clickable-icon"
				aria-label="Toggle sidebar"
				@click="${toggleSidebarCollapsed}"
			>${() => (chromeState.sidebarCollapsed ? icon("chevron-right") : icon("chevron-left"))}</button>
			<div class="oasbox-sidebar-content">
				<div class="vertical-tab-header-group">
					<div class="vertical-tab-header-group-title">Sandbox</div>
					<a class="${navClass(onComponents)}" href="/components">Components</a>
					<a class="${navClass(onViews)}" href="/views">Views</a>
				</div>
				<div class="vertical-tab-header-group">
					<div class="vertical-tab-header-group-title">Reference</div>
					<a class="${navClass(activePath === "/reference")}" href="/reference">Tokens</a>
					<a class="${navClass(activePath === "/reference/classes")}" href="/reference/classes">Classes</a>
					<a class="${navClass(activePath === "/reference/icons")}" href="/reference/icons">Icons</a>
				</div>
			</div>
			<div
				class="oasbox-sidebar-resize-handle"
				aria-hidden="true"
				@mousedown="${startSidebarResize}"
			></div>
		</nav>
	`;
}
