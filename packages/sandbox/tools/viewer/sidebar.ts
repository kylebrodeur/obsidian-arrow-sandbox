import { html, reactive } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";

/**
 * Viewer navigation sidebar. Sandbox chrome — never ports to a plugin.
 */

const sidebarState = reactive({ collapsed: false });

function navClass(active: boolean): string {
	return active
		? "vertical-tab-nav-item oasbox-nav-item is-active"
		: "vertical-tab-nav-item oasbox-nav-item";
}

function toggleSidebar(): void {
	sidebarState.collapsed = !sidebarState.collapsed;
}

export function ViewerSidebar(activePath: string): ArrowExpression {
	const onComponents = activePath.startsWith("/components");
	const onViews = activePath.startsWith("/views");
	return html`
		<nav class="${() => `oasbox-sidebar${sidebarState.collapsed ? " is-collapsed" : ""}`}">
			<button
				class="oasbox-sidebar-toggle clickable-icon"
				aria-label="Toggle sidebar"
				@click="${toggleSidebar}"
			>${() => (sidebarState.collapsed ? "›" : "‹")}</button>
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
				</div>
			</div>
		</nav>
	`;
}
