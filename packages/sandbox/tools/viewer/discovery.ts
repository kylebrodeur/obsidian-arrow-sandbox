import type { ArrowExpression } from "@arrow-js/core";
import { buildStoryTree, storyMetaFromGlobKey, titleFromSlug } from "./derive";
import type { StoryDef, StoryVariant } from "./stories";
import { normalizeVariants, validateStoryDef } from "./stories";

/**
 * Discovers stories/*.stories.ts files at build time. Stories live in the
 * top-level stories/ directory (not in src/), keeping src/ pure component code.
 * The glob key IS the file path, so src locations shown in the viewer are
 * derived, never hand-maintained. One malformed story file is skipped (with a
 * console.warn and an entry in invalidStories) — it never blanks the viewer.
 */

export interface DiscoveredStory {
	slug: string;
	title: string;
	description?: string;
	storiesPath: string;
	componentPath: string;
	variants: Record<string, StoryVariant>;
	children: string[];
	status: "live" | "draft";
	kind: "view" | "component";
	readableWidth: boolean;
	decorator?: (content: ArrowExpression) => ArrowExpression;
}

export interface InvalidStory {
	storiesPath: string;
	reason: string;
}

const modules = import.meta.glob("../../stories/**/*.stories.ts", { eager: true }) as Record<
	string,
	{ default?: unknown }
>;

export const stories: DiscoveredStory[] = [];
export const invalidStories: InvalidStory[] = [];

for (const [globKey, mod] of Object.entries(modules)) {
	const meta = storyMetaFromGlobKey(globKey);
	const check = validateStoryDef(mod.default);
	if (!check.ok) {
		console.warn(`[viewer] skipping ${meta.storiesPath}: ${check.reason}`);
		invalidStories.push({ storiesPath: meta.storiesPath, reason: check.reason });
		continue;
	}
	const def = mod.default as StoryDef;
	const autoKind = meta.storiesPath.startsWith("stories/views/") ? "view" : "component";
	stories.push({
		slug: meta.slug,
		title: def.title ?? titleFromSlug(meta.slug),
		description: def.description,
		storiesPath: meta.storiesPath,
		componentPath: def.componentPath ?? meta.componentPath,
		variants: normalizeVariants(def.variants),
		children: def.children ?? [],
		status: def.status ?? "draft",
		kind: def.kind ?? autoKind,
		readableWidth: def.readableWidth ?? false,
		decorator: def.decorator,
	});
}

stories.sort((a, b) => a.title.localeCompare(b.title));

export const storyTree = buildStoryTree(stories);

export function findStory(slug: string): DiscoveredStory | undefined {
	return stories.find((story) => story.slug === slug);
}

/** Canonical detail-page URL for a story, keyed off its kind: view stories live
 *  under /views/<slug>, component stories under /components/<slug>. Single source
 *  of truth for every internal link so a story's URL always matches its kind. */
export function storyPath(story: Pick<DiscoveredStory, "kind" | "slug">): string {
	return `/${story.kind === "view" ? "views" : "components"}/${story.slug}`;
}
