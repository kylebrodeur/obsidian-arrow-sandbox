import { reactive } from "@arrow-js/core";

/**
 * Sandbox-only pane sizing. Obsidian panes are user-resizable, so we let
 * the tester adjust the pane width (height stays pinned to the window). Sandbox
 * chrome — not ported into the plugin.
 */
export const MIN_WIDTH = 240;
export const WIDTH_PRESETS = [280, 360, 480, 640, 800];

// ── Chrome panel state (sidebar + details frame) ───────────────────────────
// Persisted to localStorage so widths/collapse survive reload.
// Completely separate from layoutState.width (the artifact canvas).

const CHROME_STORAGE_KEY = "oasbox-chrome-state";
const SIDEBAR_DEFAULT_WIDTH = 220;
export const FRAME_DEFAULT_WIDTH = 380;
/** Wider default frame for reference pages (Classes/Tokens) — their content is a
 *  dense list with inline previews, so it needs more room than a story's
 *  details panel. Still user-resizable; this is just the per-route default. */
export const REFERENCE_FRAME_WIDTH = 480;
const CHROME_MIN_WIDTH = 120;
const CHROME_MAX_SIDEBAR = 480;
const CHROME_MAX_FRAME = 640;

type ChromeStateShape = {
	sidebarWidth: number;
	sidebarCollapsed: boolean;
	frameWidth: number;
	frameCollapsed: boolean;
};

function loadChromeState(): ChromeStateShape {
	const defaults: ChromeStateShape = {
		sidebarWidth: SIDEBAR_DEFAULT_WIDTH,
		sidebarCollapsed: false,
		frameWidth: FRAME_DEFAULT_WIDTH,
		frameCollapsed: false,
	};
	try {
		const raw = localStorage.getItem(CHROME_STORAGE_KEY);
		if (!raw) return defaults;
		const parsed = JSON.parse(raw) as Partial<ChromeStateShape>;
		return {
			sidebarWidth:
				typeof parsed.sidebarWidth === "number" ? parsed.sidebarWidth : defaults.sidebarWidth,
			sidebarCollapsed:
				typeof parsed.sidebarCollapsed === "boolean"
					? parsed.sidebarCollapsed
					: defaults.sidebarCollapsed,
			frameWidth: typeof parsed.frameWidth === "number" ? parsed.frameWidth : defaults.frameWidth,
			frameCollapsed:
				typeof parsed.frameCollapsed === "boolean"
					? parsed.frameCollapsed
					: defaults.frameCollapsed,
		};
	} catch {
		return defaults;
	}
}

function saveChromeState(): void {
	try {
		localStorage.setItem(
			CHROME_STORAGE_KEY,
			JSON.stringify({
				sidebarWidth: chromeState.sidebarWidth,
				sidebarCollapsed: chromeState.sidebarCollapsed,
				frameWidth: chromeState.frameWidth,
				frameCollapsed: chromeState.frameCollapsed,
			})
		);
	} catch {
		// localStorage unavailable (e.g. private browsing); silently ignore
	}
}

/** Reactive chrome panel state. Persisted across reloads. */
export const chromeState = reactive<ChromeStateShape>(loadChromeState());

export function toggleSidebarCollapsed(): void {
	chromeState.sidebarCollapsed = !chromeState.sidebarCollapsed;
	saveChromeState();
}

export function toggleFrameCollapsed(): void {
	chromeState.frameCollapsed = !chromeState.frameCollapsed;
	saveChromeState();
}

/** Start a drag-resize for the sidebar's right edge. */
export function startSidebarResize(event: Event): void {
	event.preventDefault();
	const startX = (event as MouseEvent).clientX;
	const startWidth = chromeState.sidebarWidth;

	const onMove = (move: MouseEvent): void => {
		const next = Math.min(
			CHROME_MAX_SIDEBAR,
			Math.max(CHROME_MIN_WIDTH, Math.round(startWidth + (move.clientX - startX)))
		);
		chromeState.sidebarWidth = next;
	};
	const onUp = (): void => {
		document.removeEventListener("mousemove", onMove);
		document.removeEventListener("mouseup", onUp);
		document.body.style.userSelect = "";
		saveChromeState();
	};

	document.body.style.userSelect = "none";
	document.addEventListener("mousemove", onMove);
	document.addEventListener("mouseup", onUp);
}

/** Start a drag-resize for the details frame's right edge. */
export function startFrameResize(event: Event): void {
	event.preventDefault();
	const startX = (event as MouseEvent).clientX;
	const startWidth = chromeState.frameWidth;

	const onMove = (move: MouseEvent): void => {
		const next = Math.min(
			CHROME_MAX_FRAME,
			Math.max(CHROME_MIN_WIDTH, Math.round(startWidth + (move.clientX - startX)))
		);
		chromeState.frameWidth = next;
		layoutState.frameUserAdjusted = true;
	};
	const onUp = (): void => {
		document.removeEventListener("mousemove", onMove);
		document.removeEventListener("mouseup", onUp);
		document.body.style.userSelect = "";
		saveChromeState();
	};

	document.body.style.userSelect = "none";
	document.addEventListener("mousemove", onMove);
	document.addEventListener("mouseup", onUp);
}

/** Starting pane width for a plain (fixed-width) view — the standard side-panel
 * width. `fill` and `readableWidth` views ignore this and fill the stage (their
 * width is automatic, like a real leaf). */
export const VIEW_DEFAULT_WIDTH = 420;

/** `userAdjusted` flips true the first time the tester drags the handle; after
 * that we stop applying per-page defaults so their chosen width sticks. */
export const layoutState = reactive<{
	width: number;
	userAdjusted: boolean;
	frameUserAdjusted: boolean;
}>({
	width: VIEW_DEFAULT_WIDTH,
	userAdjusted: false,
	frameUserAdjusted: false,
});

/** Apply a route's preferred default width, unless the tester has taken over. */
export function applyDefaultWidth(px: number): void {
	if (!layoutState.userAdjusted) {
		setWidth(px);
	}
}

/** Apply a route's preferred details-frame width, unless the tester has dragged
 *  the frame this session. Called on every navigation so the frame resets to
 *  the route's default (narrow for stories, wide for reference pages). */
export function applyDefaultFrameWidth(px: number): void {
	if (!layoutState.frameUserAdjusted) {
		chromeState.frameWidth = px;
	}
}

/** Toolbar page state, updated by the client router on every navigation.
 *  `widthControl` is true only when the current page shows the width-driven view
 *  canvas; the component canvas fills its stage and ignores `layoutState.width`,
 *  so the "Pane width" control is hidden there rather than left inert. */
export const pageState = reactive<{ breadcrumb: string; widthControl: boolean }>({
	breadcrumb: "",
	widthControl: false,
});

function maxWidth(): number {
	return Math.max(MIN_WIDTH, window.innerWidth);
}

export function setWidth(px: number): void {
	layoutState.width = Math.min(maxWidth(), Math.max(MIN_WIDTH, Math.round(px)));
}

/** Start a drag-resize from the pane's edge handle. Typed as `Event` so it
 * binds directly to Arrow's `@mousedown` handler signature. */
export function startResize(event: Event): void {
	event.preventDefault();
	layoutState.userAdjusted = true;
	const startX = (event as MouseEvent).clientX;
	const startWidth = layoutState.width;

	const onMove = (move: MouseEvent): void => {
		setWidth(startWidth + (move.clientX - startX));
	};
	const onUp = (): void => {
		document.removeEventListener("mousemove", onMove);
		document.removeEventListener("mouseup", onUp);
		document.body.style.userSelect = "";
	};

	document.body.style.userSelect = "none";
	document.addEventListener("mousemove", onMove);
	document.addEventListener("mouseup", onUp);
}
