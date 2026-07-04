import type { ArrowExpression } from "@arrow-js/core";

/**
 * Single-object story format (see the 2026-06-30 spec's decision record: CSF 3
 * and Ladle were the references; we diverged because no Storybook renderer
 * exists for Arrow, and one validated object is harder to get wrong).
 */

export interface StoryVariant {
	render: () => ArrowExpression;
	notes?: string;
}

export type VariantInput = StoryVariant | (() => ArrowExpression);

export interface StoryDef {
	/** Display name; defaults to the start-cased filename. */
	title?: string;
	/** One-line description shown in the tree and header. */
	description?: string;
	/** Repo-relative override for where the component lives. Defaults to mirroring
	 * the stories/ subtree into src/components/ (stories/Foo.stories.ts →
	 * src/components/Foo.ts), so set this for views (src/views/…) and for a
	 * subcomponent defined inside its parent's file. */
	componentPath?: string;
	/** "view" = full pane frame. "component" = centered canvas with separate details panel.
	 *  Auto-detected from stories/ path if omitted. */
	kind?: "view" | "component";
	/** Obsidian surface a view replicates — orthogonal to `kind`.
	 *  "panel" (default) = full-bleed custom view (workspace leaf).
	 *  "editor" = readable line width (note/document style): the sandbox widens
	 *  the pane so the centering is visible. The width itself comes from the
	 *  component wrapping its content in the portable `oas-readable-width` utility
	 *  (scaffolded by `create:view --editor`), so it ports 1:1 into the plugin. */
	surface?: "panel" | "editor";
	/** Wraps the rendered variant — use for ancestor class context.
	 *  Example: (content) => html`<div class="my-shell">${content}</div>` */
	decorator?: (content: ArrowExpression) => ArrowExpression;
	/** Named variants; keys are human strings ("default", "dev mode off"). */
	variants: Record<string, VariantInput>;
	/** Slugs of subcomponent stories for drill-in nesting. */
	children?: string[];
	/** Whether this component is production-ready or still in development. */
	status?: "live" | "draft";
}

export function defineStories(def: StoryDef): StoryDef {
	return def;
}

export type ValidationResult = { ok: true } | { ok: false; reason: string };

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateStoryDef(def: unknown): ValidationResult {
	if (!isRecord(def)) {
		return { ok: false, reason: "default export is not an object (use defineStories({...}))" };
	}
	for (const field of ["title", "description", "componentPath"] as const) {
		if (field in def && typeof def[field] !== "string") {
			return { ok: false, reason: `"${field}" must be a string` };
		}
	}
	if (!isRecord(def.variants) || Object.keys(def.variants).length === 0) {
		return { ok: false, reason: '"variants" must be a non-empty object' };
	}
	for (const [name, variant] of Object.entries(def.variants)) {
		const valid =
			typeof variant === "function" || (isRecord(variant) && typeof variant.render === "function");
		if (!valid) {
			return { ok: false, reason: `variant "${name}" must be a render fn or { render }` };
		}
	}
	if ("children" in def) {
		const children = def.children;
		if (!Array.isArray(children) || children.some((child) => typeof child !== "string")) {
			return { ok: false, reason: '"children" must be an array of story slugs' };
		}
	}
	if ("status" in def) {
		if (def.status !== "live" && def.status !== "draft") {
			return { ok: false, reason: '"status" must be "live" or "draft"' };
		}
	}
	if ("kind" in def) {
		if (def.kind !== "view" && def.kind !== "component") {
			return { ok: false, reason: '"kind" must be "view" or "component"' };
		}
	}
	if ("surface" in def) {
		if (def.surface !== "panel" && def.surface !== "editor") {
			return { ok: false, reason: '"surface" must be "panel" or "editor"' };
		}
	}
	if ("decorator" in def) {
		if (typeof def.decorator !== "function") {
			return { ok: false, reason: '"decorator" must be a function' };
		}
	}
	return { ok: true };
}

export function normalizeVariants(
	variants: Record<string, VariantInput>
): Record<string, StoryVariant> {
	const out: Record<string, StoryVariant> = {};
	for (const [name, variant] of Object.entries(variants)) {
		out[name] = typeof variant === "function" ? { render: variant } : variant;
	}
	return out;
}
