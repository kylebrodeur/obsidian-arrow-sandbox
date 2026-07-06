/**
 * Popover positioning + dismiss — the one controller every popover variant uses.
 * Anchor-rect model: positions a `position:fixed` box off any trigger element's
 * bounding rect (or a caret point), clamped to the shell bounds, flipping side on
 * overflow. App-agnostic — no CSS anchor-wrapper required, so a popover can live
 * anywhere inside a shell. Framework-light (plain DOM), so it ports 1:1.
 */

export type PopoverPosition =
	| {
			mode: "anchor";
			/** The trigger element to position against. Getter so it resolves at open time. */
			anchor: () => HTMLElement | null;
			/** Preferred side; `auto` picks whichever has more room. Default `bottom`. */
			placement?: "top" | "bottom" | "auto";
			/** Horizontal edge to align to the anchor. Default `start` (left edges). */
			align?: "start" | "end";
	  }
	| { mode: "caret"; point: () => { top: number; left: number } } // viewport px (e.g. textarea caret)
	| { mode: "inline" }; // in-flow, no positioning

const GAP = 6;
const MARGIN = 8;

function boundsBox(bounds?: HTMLElement | null): {
	minX: number;
	maxX: number;
	minY: number;
	maxY: number;
} {
	if (bounds) {
		const b = bounds.getBoundingClientRect();
		return {
			minX: b.left + MARGIN,
			maxX: b.right - MARGIN,
			minY: b.top + MARGIN,
			maxY: b.bottom - MARGIN,
		};
	}
	return {
		minX: MARGIN,
		maxX: window.innerWidth - MARGIN,
		minY: MARGIN,
		maxY: window.innerHeight - MARGIN,
	};
}

const clamp = (v: number, lo: number, hi: number): number =>
	Math.min(Math.max(v, lo), Math.max(lo, hi));

/**
 * Position `el` (set to `position:fixed`) per `position`, clamped within `bounds`
 * (default: viewport). Call on open and again on scroll/resize while open.
 */
export function placePopover(
	el: HTMLElement,
	position: PopoverPosition,
	bounds?: HTMLElement | null
): void {
	if (position.mode === "inline") return;
	el.style.position = "fixed";
	const { minX, maxX, minY, maxY } = boundsBox(bounds);
	// Cap the popover's width to the available bounds before measuring — this
	// prevents a width: 100% or oversized explicit width from exceeding the pane.
	const availableW = maxX - minX;
	if (el.offsetWidth > availableW) el.style.maxWidth = `${availableW}px`;
	const w = el.offsetWidth;
	const h = el.offsetHeight;

	if (position.mode === "caret") {
		const p = position.point();
		const left = clamp(p.left, minX, maxX - w);
		// Open downward from the caret; flip above if it would overflow the bottom.
		const top = p.top + h > maxY ? Math.max(minY, p.top - h) : p.top;
		el.style.left = `${left}px`;
		el.style.top = `${top}px`;
		return;
	}

	const anchor = position.anchor();
	if (!anchor) return;
	const a = anchor.getBoundingClientRect();
	const placement = position.placement ?? "bottom";
	const roomBelow = maxY - a.bottom;
	const roomAbove = a.top - minY;

	let below: boolean;
	if (placement === "top") below = false;
	else if (placement === "bottom") below = true;
	else below = roomBelow >= roomAbove;
	// Flip to the side that fits if the preferred side can't hold the box.
	if (below && roomBelow < h + GAP && roomAbove > roomBelow) below = false;
	if (!below && roomAbove < h + GAP && roomBelow > roomAbove) below = true;

	const top = below ? a.bottom + GAP : a.top - GAP - h;
	const left = (position.align ?? "start") === "end" ? a.right - w : a.left;

	el.style.left = `${clamp(left, minX, maxX - w)}px`;
	el.style.top = `${clamp(top, minY, maxY - h)}px`;
}

/**
 * Wire click-outside + Escape → `onDismiss`. Clicks inside `el` or any `ignore`
 * element (e.g. the trigger, so a toggle click doesn't self-dismiss) are ignored.
 * Call this *after* the opening interaction has been handled (the Popover wires it
 * from a nextTick, so the opening click is already dispatched — no defer needed;
 * a requestAnimationFrame defer would silently never fire in a background tab).
 * Returns a teardown to call on close.
 */
export function bindDismiss(
	el: HTMLElement,
	onDismiss: () => void,
	opts?: { ignore?: (HTMLElement | null)[] }
): () => void {
	const onDown = (e: Event): void => {
		const t = e.target as Node;
		if (el.contains(t)) return;
		if (opts?.ignore?.some((n) => n?.contains(t))) return;
		onDismiss();
	};
	const onKey = (e: KeyboardEvent): void => {
		if (e.key === "Escape") {
			e.preventDefault();
			onDismiss();
		}
	};
	document.addEventListener("mousedown", onDown, true);
	document.addEventListener("keydown", onKey, true);
	return () => {
		document.removeEventListener("mousedown", onDown, true);
		document.removeEventListener("keydown", onKey, true);
	};
}

// Style properties mirrored from a textarea onto the ghost div for caret measurement.
const MIRROR_PROPS = [
	"boxSizing",
	"width",
	"paddingTop",
	"paddingRight",
	"paddingBottom",
	"paddingLeft",
	"borderTopWidth",
	"borderRightWidth",
	"borderBottomWidth",
	"borderLeftWidth",
	"fontFamily",
	"fontSize",
	"fontWeight",
	"fontStyle",
	"letterSpacing",
	"lineHeight",
	"textTransform",
	"wordSpacing",
	"whiteSpace",
	"wordWrap",
] as const;

/**
 * Measure the caret position (viewport px) inside a textarea via a ghost mirror
 * div — the standard technique for anchoring `@`/slash suggests to the caret.
 */
export function caretPoint(textarea: HTMLTextAreaElement): { top: number; left: number } {
	const rect = textarea.getBoundingClientRect();
	const style = getComputedStyle(textarea);
	const mirror = document.createElement("div");
	const s = mirror.style;
	s.position = "absolute";
	s.visibility = "hidden";
	s.whiteSpace = "pre-wrap";
	s.overflowWrap = "break-word";
	// Copy the mirrored camelCase style props. Index via a string record because the
	// typed CSSStyleDeclaration index includes read-only members (length, parentRule).
	const src = style as unknown as Record<string, string>;
	const dst = s as unknown as Record<string, string>;
	for (const prop of MIRROR_PROPS) dst[prop] = src[prop];
	const caret = textarea.selectionStart;
	mirror.textContent = textarea.value.slice(0, caret);
	const marker = document.createElement("span");
	marker.textContent = textarea.value.slice(caret) || ".";
	mirror.appendChild(marker);
	document.body.appendChild(mirror);
	const top =
		rect.top + marker.offsetTop - textarea.scrollTop + Number.parseFloat(style.lineHeight || "16");
	const left = rect.left + marker.offsetLeft - textarea.scrollLeft;
	document.body.removeChild(mirror);
	return { top, left };
}
