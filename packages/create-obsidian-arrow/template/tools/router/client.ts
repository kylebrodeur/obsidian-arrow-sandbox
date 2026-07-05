import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import { Frame } from "../sandbox/frame";
import {
	FRAME_DEFAULT_WIDTH,
	applyDefaultFrameWidth,
	applyDefaultWidth,
	layoutState,
	pageState,
	startResize,
} from "../sandbox/layout";
import { Shell } from "../sandbox/shell";
import type { Page } from "./routeToPage";
import { routeToPage } from "./routeToPage";

/**
 * Client router. Prefers the native Navigation API (single `navigate` event
 * stream, reliable history traversal) and falls back to the History API +
 * click interception for browsers without it. Both paths resolve through the
 * one `routeToPage()` and re-mount the Frame into the root.
 *
 * Minimal Navigation API typings — TS lib coverage varies by version, so we
 * structurally type only the members we touch instead of relying on lib.dom.
 */
interface NavigateEventLike {
	canIntercept: boolean;
	hashChange: boolean;
	downloadRequest: string | null;
	destination: { url: string };
	intercept(options: { handler: () => Promise<void> | void }): void;
}

interface NavigationLike {
	addEventListener(type: "navigate", listener: (event: NavigateEventLike) => void): void;
}

function getNavigation(): NavigationLike | undefined {
	return (window as unknown as { navigation?: NavigationLike }).navigation;
}

/** Component canvas: fills remaining stage width so the component has full room. */
function ComponentCanvas(content: ArrowExpression): ArrowExpression {
	return html`
		<div class="oasbox-component-canvas" style="flex:1">
			${content}
		</div>
	`;
}

/** View canvas: width controlled by pane-width slider, content fills full height. */
function ViewCanvas(content: ArrowExpression): ArrowExpression {
	return html`
		<div class="oasbox-view-canvas" style="${() => `width:${layoutState.width}px`}">
			${content}
			<div class="oasbox-resize-handle" aria-hidden="true" @mousedown="${startResize}"></div>
		</div>
	`;
}

/** Fill view canvas: a view that uses the full available stage width (like a real
 *  leaf) — no fixed pane width, no resize handle. For editor/diff/canvas views. */
function ViewCanvasFill(content: ArrowExpression): ArrowExpression {
	return html`
		<div class="oasbox-view-canvas oasbox-view-canvas-fill" style="flex:1">
			${content}
		</div>
	`;
}

export function startRouter(root: HTMLElement): void {
	const render = (url: string): void => {
		let resolved = routeToPage(url);
		for (let hops = 0; "redirect" in resolved && hops < 3; hops++) {
			window.history.replaceState({}, "", resolved.redirect);
			resolved = routeToPage(resolved.redirect);
		}
		if ("redirect" in resolved) {
			return;
		}
		const page: Page = resolved;
		document.title = page.title;
		pageState.breadcrumb = page.breadcrumb;
		// Width control applies only to a fixed-width view canvas — not the component
		// canvas (fills) nor a fill view (width is automatic).
		pageState.widthControl = page.viewCanvas === true && page.fillCanvas !== true;
		if (page.defaultWidth !== undefined) {
			applyDefaultWidth(page.defaultWidth);
		}
		// Reset the details frame to this route's default width (wide for reference
		// pages, narrow otherwise) unless the tester has dragged it this session.
		applyDefaultFrameWidth(page.frameWidth ?? FRAME_DEFAULT_WIDTH);
		root.replaceChildren();

		let content: ArrowExpression;
		if (page.sidebar && page.canvas) {
			const canvasEl = page.viewCanvas
				? page.fillCanvas
					? ViewCanvasFill(page.canvas)
					: ViewCanvas(page.canvas)
				: ComponentCanvas(page.canvas);
			content = html`${page.sidebar}${Frame(page.view)}${canvasEl}`;
		} else if (page.sidebar) {
			content = html`${page.sidebar}${Frame(page.view)}`;
		} else {
			content = Frame(page.view);
		}
		Shell(content)(root);
	};

	render(window.location.href);

	const navigation = getNavigation();
	if (navigation) {
		navigation.addEventListener("navigate", (event) => {
			if (!event.canIntercept || event.hashChange || event.downloadRequest !== null) {
				return;
			}
			const destination = new URL(event.destination.url);
			if (destination.origin !== window.location.origin) {
				return;
			}
			event.intercept({
				handler: () => {
					render(destination.href);
				},
			});
		});
		return;
	}

	// History API fallback for browsers without the Navigation API.
	document.addEventListener("click", (event) => {
		if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) {
			return;
		}
		const target = event.target as Element | null;
		const link = target?.closest("a");
		if (!link) {
			return;
		}
		const href = link.getAttribute("href");
		if (!href || link.target === "_blank" || link.hasAttribute("download")) {
			return;
		}
		const destination = new URL(href, window.location.origin);
		if (destination.origin !== window.location.origin) {
			return;
		}
		event.preventDefault();
		window.history.pushState({}, "", destination.href);
		render(destination.href);
	});

	window.addEventListener("popstate", () => {
		render(window.location.href);
	});
}
