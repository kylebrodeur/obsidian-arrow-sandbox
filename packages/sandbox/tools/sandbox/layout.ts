import { reactive } from "@arrow-js/core";

/**
 * Sandbox-only panel sizing. Obsidian side panels are user-resizable, so we let
 * the tester adjust the pane width (height stays pinned to the window). Sandbox
 * chrome — not ported into the plugin.
 */
export const MIN_WIDTH = 240;
export const WIDTH_PRESETS = [280, 360, 480, 640, 800];

/** Sensible starting pane width per view. Views without readableWidth open at
 * the standard pane width; readableWidth views open wider so the centered
 * column is visible (the pane must exceed --file-line-width, 700px). */
export const VIEW_DEFAULT_WIDTH = 420;
export const READABLE_VIEW_DEFAULT_WIDTH = 820;

/** `userAdjusted` flips true the first time the tester drags the handle; after
 * that we stop applying per-page defaults so their chosen width sticks. */
export const layoutState = reactive<{ width: number; userAdjusted: boolean }>({
	width: VIEW_DEFAULT_WIDTH,
	userAdjusted: false,
});

/** Apply a route's preferred default width, unless the tester has taken over. */
export function applyDefaultWidth(px: number): void {
	if (!layoutState.userAdjusted) {
		setWidth(px);
	}
}

/** Current page breadcrumb shown in the toolbar. Updated by the client router. */
export const pageState = reactive<{ breadcrumb: string }>({ breadcrumb: "" });

function maxWidth(): number {
	return Math.max(MIN_WIDTH, window.innerWidth);
}

export function setWidth(px: number): void {
	layoutState.width = Math.min(maxWidth(), Math.max(MIN_WIDTH, Math.round(px)));
}

/** Start a drag-resize from the panel's edge handle. Typed as `Event` so it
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
