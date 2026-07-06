import { reactive } from "@arrow-js/core";

/** Reactive state for the Icons reference page canvas. */
export const iconPreviewState = reactive({
	/** Currently selected icon name, or "" when nothing is selected. */
	selected: "",
	/** Obsidian CSS variable name for the icon size. */
	sizeVar: "--icon-m",
	/** Obsidian CSS variable name for the stroke width, or custom "auto" to follow the size. */
	strokeVar: "auto",
	/** CSS color value; defaults to currentColor (inherits from parent text color). */
	color: "currentColor",
});

/** Named size options mapping display label → CSS var. */
export const SIZE_OPTIONS: { label: string; sizeVar: string; strokeVar: string }[] = [
	{ label: "xs  (14px)", sizeVar: "--icon-xs", strokeVar: "--icon-xs-stroke-width" },
	{ label: "s   (16px)", sizeVar: "--icon-s", strokeVar: "--icon-s-stroke-width" },
	{ label: "m   (18px)", sizeVar: "--icon-m", strokeVar: "--icon-m-stroke-width" },
	{ label: "l   (18px)", sizeVar: "--icon-l", strokeVar: "--icon-l-stroke-width" },
	{ label: "xl  (32px)", sizeVar: "--icon-xl", strokeVar: "--icon-xl-stroke-width" },
];

/** Named color options. */
export const COLOR_OPTIONS: { label: string; value: string }[] = [
	{ label: "Default (currentColor)", value: "currentColor" },
	{ label: "Normal text", value: "var(--text-normal)" },
	{ label: "Muted text", value: "var(--text-muted)" },
	{ label: "Accent", value: "var(--interactive-accent)" },
	{ label: "Success", value: "var(--text-success)" },
	{ label: "Warning", value: "var(--text-warning)" },
	{ label: "Error", value: "var(--text-error)" },
];
