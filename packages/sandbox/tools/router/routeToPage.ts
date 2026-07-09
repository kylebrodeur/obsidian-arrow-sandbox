import type { ArrowExpression } from "@arrow-js/core";
import { html } from "@arrow-js/core";
import { Home } from "../sandbox/home";
import { REFERENCE_FRAME_WIDTH, VIEW_DEFAULT_WIDTH } from "../sandbox/layout";
import { ClassesPage } from "../viewer/ClassesPage";
import { ComponentsIndex } from "../viewer/ComponentsIndex";
import { findStory, storyPath } from "../viewer/discovery";
import { IconPreviewCanvas } from "../viewer/IconPreviewCanvas";
import { IconsPage } from "../viewer/IconsPage";
import { ReferencePreviewCanvas } from "../viewer/ReferencePreviewCanvas";
import { StoryPageCanvas, StoryPageDetails } from "../viewer/StoryPage";
import { ViewerSidebar } from "../viewer/sidebar";
import { TokensPage } from "../viewer/TokensPage";
import { ViewsIndex } from "../viewer/ViewsIndex";

/**
 * Single route resolver, shared by every entry point (Arrow scaffold shape, so
 * a future SSR lane could call it identically). Pages may carry a sidebar
 * (rendered outside the pane) and routes may resolve to a redirect, which the
 * client router applies via history.replaceState.
 */
export interface Page {
	status: number;
	title: string;
	/** Short breadcrumb shown in the toolbar (no app-name suffix). */
	breadcrumb: string;
	view: ArrowExpression;
	sidebar?: ArrowExpression;
	canvas?: ArrowExpression;
	/** When true the canvas renders full-height (view story), not centered (component story). */
	viewCanvas?: boolean;
	/** When true a view fills the full available stage width instead of the fixed
	 * pane width (like a real leaf) — for editor/diff/canvas-style views. The
	 * pane-width control hides. Only meaningful with `viewCanvas`. */
	fillCanvas?: boolean;
	/** Preferred initial pane width for this route (sandbox chrome). Applied by
	 * the client router until the tester drags the resize handle. Omitted when
	 * the view fills (width is automatic). */
	defaultWidth?: number;
	/** Preferred details-frame width for this route (sandbox chrome). Reference
	 * pages request a wider frame for their dense content; defaults narrow. */
	frameWidth?: number;
}

export interface Redirect {
	redirect: string;
}

const APP_NAME = "Arrow Sandbox";

function notFound(pathname: string): Page {
	return {
		status: 404,
		title: `Not found · ${APP_NAME}`,
		breadcrumb: "Not found",
		view: html`
			<div class="oasbox-settings">
				<div class="setting-item setting-item-heading">
					<div class="setting-item-info">
						<div class="setting-item-name">Not found</div>
						<div class="setting-item-description">
							No route for <code>${pathname}</code>. <a href="/">Back home</a>.
						</div>
					</div>
				</div>
			</div>
		`,
	};
}

export function routeToPage(url: string): Page | Redirect {
	const { pathname, searchParams } = new URL(url, window.location.origin);

	if (pathname === "/" || pathname === "") {
		return { status: 200, title: APP_NAME, breadcrumb: APP_NAME, view: Home() };
	}

	if (pathname === "/components" || pathname === "/components/") {
		return {
			status: 200,
			title: `Components · ${APP_NAME}`,
			breadcrumb: "Components",
			view: ComponentsIndex(),
			sidebar: ViewerSidebar(pathname),
		};
	}

	if (pathname === "/views" || pathname === "/views/") {
		return {
			status: 200,
			title: `Views · ${APP_NAME}`,
			breadcrumb: "Views",
			view: ViewsIndex(),
			sidebar: ViewerSidebar(pathname),
		};
	}

	// Story detail: /components/<slug> for component stories, /views/<slug> for
	// view stories. Each kind resolves only under its own prefix; a slug under the
	// wrong prefix 404s so every story has exactly one canonical URL.
	const storyMatch = pathname.match(/^\/(components|views)\/([^/]+)$/);
	if (storyMatch) {
		const [, prefix, slug] = storyMatch;
		const story = findStory(slug);
		const expectedPrefix = story?.kind === "view" ? "views" : "components";
		if (!story || prefix !== expectedPrefix) {
			return { ...notFound(pathname), sidebar: ViewerSidebar(pathname) };
		}
		const requested = searchParams.get("variant");
		const variantName = requested ?? Object.keys(story.variants)[0];
		const isView = story.kind === "view";
		// A view fills the full stage (like a real Obsidian leaf) when it either
		// opts in with `fill`, or uses `readableWidth` — the readable column is
		// centered within the full leaf width via oas-readable-width, so the view
		// must fill to center correctly (chrome full-bleed, column capped). Only a
		// plain default view uses the fixed sandbox pane width.
		const fills = isView && (story.fill || story.readableWidth);
		return {
			status: story.variants[variantName] ? 200 : 404,
			title: `${story.title} · ${APP_NAME}`,
			breadcrumb: story.title,
			view: StoryPageDetails(story, variantName),
			sidebar: ViewerSidebar(storyPath(story)),
			canvas: StoryPageCanvas(story, variantName),
			viewCanvas: isView,
			fillCanvas: fills,
			// A filling view sizes to the stage automatically → no fixed default width.
			defaultWidth: fills ? undefined : VIEW_DEFAULT_WIDTH,
		};
	}

	if (pathname === "/reference") {
		return {
			status: 200,
			title: `Tokens · ${APP_NAME}`,
			breadcrumb: "Tokens",
			view: TokensPage(),
			sidebar: ViewerSidebar(pathname),
			canvas: ReferencePreviewCanvas(),
			frameWidth: REFERENCE_FRAME_WIDTH,
		};
	}

	if (pathname === "/reference/classes") {
		return {
			status: 200,
			title: `Classes · ${APP_NAME}`,
			breadcrumb: "Classes",
			view: ClassesPage(),
			sidebar: ViewerSidebar(pathname),
			canvas: ReferencePreviewCanvas(),
			frameWidth: REFERENCE_FRAME_WIDTH,
		};
	}

	if (pathname === "/reference/icons") {
		return {
			status: 200,
			title: `Icons · ${APP_NAME}`,
			breadcrumb: "Icons",
			view: IconsPage(),
			sidebar: ViewerSidebar(pathname),
			canvas: IconPreviewCanvas(),
			frameWidth: REFERENCE_FRAME_WIDTH,
		};
	}

	return notFound(pathname);
}
