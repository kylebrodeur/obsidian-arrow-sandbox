/**
 * Pure derivation helpers for the component viewer. DOM-free so node:test can
 * cover them directly (via --experimental-strip-types).
 *
 * Glob keys come from import.meta.glob in src/viewer/discovery.ts, relative to
 * src/viewer/ — e.g. "../../stories/SettingsPanel.stories.ts".
 */

export interface StoryPathMeta {
	slug: string;
	storiesPath: string;
	componentPath: string;
}

export function kebabCase(name: string): string {
	return name
		.replace(/([a-z0-9])([A-Z])/g, "$1-$2")
		.replace(/[\s_]+/g, "-")
		.toLowerCase();
}

export function titleFromSlug(slug: string): string {
	return slug
		.split("-")
		.filter(Boolean)
		.map((word) => word[0].toUpperCase() + word.slice(1))
		.join(" ");
}

/**
 * "../../stories/Foo.stories.ts" → project-relative paths + slug.
 *
 * Glob keys are relative to src/viewer/, so "../../" reaches the project root.
 * Default componentPath mirrors the stories/ subtree into src/components/:
 *   stories/Foo.stories.ts       → src/components/Foo.ts
 *   stories/chat/Foo.stories.ts  → src/components/chat/Foo.ts
 * Override with componentPath in the story def when the component lives elsewhere.
 */
export function storyMetaFromGlobKey(globKey: string): StoryPathMeta {
	const storiesPath = globKey.replace(/^(\.\.\/)+/, "");
	const componentPath = storiesPath
		.replace(/^stories\//, "src/components/")
		.replace(/\.stories\.ts$/, ".ts");
	const base = storiesPath.split("/").pop() ?? "";
	const slug = kebabCase(base.replace(/\.stories\.ts$/, ""));
	return { slug, storiesPath, componentPath };
}
