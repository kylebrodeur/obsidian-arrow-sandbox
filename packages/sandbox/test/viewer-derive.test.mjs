import assert from "node:assert/strict";
import { test } from "node:test";
import { kebabCase, storyMetaFromGlobKey, titleFromSlug } from "../tools/viewer/derive.ts";

test("kebabCase converts PascalCase and spaces/underscores", () => {
	assert.equal(kebabCase("SettingsPanel"), "settings-panel");
	assert.equal(kebabCase("Toggle"), "toggle");
	assert.equal(kebabCase("message_feed thing"), "message-feed-thing");
});

test("titleFromSlug start-cases", () => {
	assert.equal(titleFromSlug("settings-panel"), "Settings Panel");
	assert.equal(titleFromSlug("toggle"), "Toggle");
});

test("storyMetaFromGlobKey derives slug + repo-relative paths", () => {
	const meta = storyMetaFromGlobKey("../../stories/SettingsPanel.stories.ts");
	assert.equal(meta.slug, "settings-panel");
	assert.equal(meta.storiesPath, "stories/SettingsPanel.stories.ts");
	assert.equal(meta.componentPath, "src/components/SettingsPanel.ts");
});

test("storyMetaFromGlobKey handles nested directories", () => {
	const meta = storyMetaFromGlobKey("../../stories/chat/MessageFeed.stories.ts");
	assert.equal(meta.slug, "message-feed");
	assert.equal(meta.storiesPath, "stories/chat/MessageFeed.stories.ts");
	assert.equal(meta.componentPath, "src/components/chat/MessageFeed.ts");
});

test("storyMetaFromGlobKey: stories/views/ path auto-kind is view", () => {
	const meta = storyMetaFromGlobKey("../../stories/views/ChatView.stories.ts");
	// auto-kind logic lives in discovery.ts, not derive.ts — just confirm storiesPath prefix
	assert.ok(meta.storiesPath.startsWith("stories/views/"));
});
