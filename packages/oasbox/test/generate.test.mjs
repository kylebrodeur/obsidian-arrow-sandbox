import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const generateMjs = path.join(here, "..", "src", "commands", "generate.mjs");

// Import pure generator functions directly
const { generateComponent, generateView, generateStory, generatePopover } = await import(
	generateMjs
);

/**
 * Create a throwaway project root in os.tmpdir().
 */
function makeTmpProject() {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "oasbox-gen-"));
	fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name: "test-project" }));
	return dir;
}

// ---------------------------------------------------------------------------
// generate component
// ---------------------------------------------------------------------------

test("generate component Foo creates Foo.ts and story", () => {
	const root = makeTmpProject();
	const result = generateComponent(root, "Foo", {});

	const tsPath = "src/components/Foo/Foo.ts";
	const storyPath = "stories/components/Foo.stories.ts";

	assert.ok(result.created.includes(tsPath), `expected ${tsPath} in created`);
	assert.ok(result.created.includes(storyPath), `expected ${storyPath} in created`);

	const ts = fs.readFileSync(path.join(root, tsPath), "utf8");
	assert.match(ts, /export function Foo/);
	assert.match(ts, /html`/);
	// No CSS import when --css not set
	assert.doesNotMatch(ts, /import "\.\/Foo\.css"/);
});

test("generate component Foo --css creates Foo.ts, Foo.css and story", () => {
	const root = makeTmpProject();
	const result = generateComponent(root, "Foo", { css: true });

	const tsPath = "src/components/Foo/Foo.ts";
	const cssPath = "src/components/Foo/Foo.css";
	const storyPath = "stories/components/Foo.stories.ts";

	assert.ok(result.created.includes(tsPath));
	assert.ok(result.created.includes(cssPath));
	assert.ok(result.created.includes(storyPath));

	const ts = fs.readFileSync(path.join(root, tsPath), "utf8");
	assert.match(ts, /import "\.\/Foo\.css"/);
});

test("generate component story has component import before defineStories import (biome sort: src < tools)", () => {
	const root = makeTmpProject();
	generateComponent(root, "Foo", {});

	const story = fs.readFileSync(path.join(root, "stories/components/Foo.stories.ts"), "utf8");
	const compIdx = story.indexOf('from "../../src/components/');
	const toolsIdx = story.indexOf('from "../../tools/viewer/stories"');
	assert.ok(compIdx !== -1, "component import not found");
	assert.ok(toolsIdx !== -1, "defineStories import not found");
	assert.ok(compIdx < toolsIdx, "component import must come before tools import");
});

// ---------------------------------------------------------------------------
// generate view
// ---------------------------------------------------------------------------

test("generate view Bar creates three view files and story with kind:view (no readableWidth)", () => {
	const root = makeTmpProject();
	const result = generateView(root, "Bar", {});

	assert.ok(result.created.includes("src/views/Bar/Bar.ts"));
	assert.ok(result.created.includes("src/views/Bar/Bar.css"));
	assert.ok(result.created.includes("src/views/Bar/state.ts"));
	assert.ok(result.created.includes("stories/views/Bar.stories.ts"));

	const ts = fs.readFileSync(path.join(root, "src/views/Bar/Bar.ts"), "utf8");
	// View is scaffolded with the full 3-zone oas-shell-view (header/body/footer)
	assert.match(ts, /class="oas-shell-view"/);
	assert.match(ts, /oas-shell-view-header/);
	assert.match(ts, /oas-shell-view-body/);
	assert.match(ts, /oas-shell-view-footer/);
	assert.doesNotMatch(ts, /oas-settings/);
	// Plain view: body is not capped at readable width
	assert.doesNotMatch(ts, /oas-readable-width/);

	const story = fs.readFileSync(path.join(root, "stories/views/Bar.stories.ts"), "utf8");
	assert.match(story, /kind: "view"/);
	assert.doesNotMatch(story, /readableWidth/);
	assert.doesNotMatch(story, /surface/);
});

test("generate view Baz --editor wraps body in oas-readable-width and sets readableWidth:true in story", () => {
	const root = makeTmpProject();
	const result = generateView(root, "Baz", { editor: true });

	assert.ok(result.created.includes("src/views/Baz/Baz.ts"));

	const ts = fs.readFileSync(path.join(root, "src/views/Baz/Baz.ts"), "utf8");
	assert.match(ts, /oas-readable-width/);

	const story = fs.readFileSync(path.join(root, "stories/views/Baz.stories.ts"), "utf8");
	assert.match(story, /readableWidth: true/);
});

test("generate view Fizz --fill sets fill:true in story and does NOT wrap oas-readable-width", () => {
	const root = makeTmpProject();
	generateView(root, "Fizz", { fill: true });

	const ts = fs.readFileSync(path.join(root, "src/views/Fizz/Fizz.ts"), "utf8");
	assert.doesNotMatch(ts, /oas-readable-width/);

	const story = fs.readFileSync(path.join(root, "stories/views/Fizz.stories.ts"), "utf8");
	assert.match(story, /fill: true/);
	assert.doesNotMatch(story, /readableWidth/);
});

test("generate view --editor wins over --fill (readableWidth is fill + cap)", () => {
	const root = makeTmpProject();
	generateView(root, "Buzz", { fill: true, editor: true });

	const ts = fs.readFileSync(path.join(root, "src/views/Buzz/Buzz.ts"), "utf8");
	assert.match(ts, /oas-readable-width/);

	const story = fs.readFileSync(path.join(root, "stories/views/Buzz.stories.ts"), "utf8");
	assert.match(story, /readableWidth: true/);
	assert.doesNotMatch(story, /fill: true/);
});

test("generate view story has src import before tools import", () => {
	const root = makeTmpProject();
	generateView(root, "Bar", {});

	const story = fs.readFileSync(path.join(root, "stories/views/Bar.stories.ts"), "utf8");
	const srcIdx = story.indexOf('from "../../src/views/');
	const toolsIdx = story.indexOf('from "../../tools/viewer/stories"');
	assert.ok(srcIdx !== -1, "src import not found");
	assert.ok(toolsIdx !== -1, "tools import not found");
	assert.ok(srcIdx < toolsIdx, "src import must come before tools import");
});

// ---------------------------------------------------------------------------
// generate story
// ---------------------------------------------------------------------------

test("generate story Qux --kind view creates only the story file", () => {
	const root = makeTmpProject();
	const result = generateStory(root, "Qux", { kind: "view" });

	assert.equal(result.created.length, 1);
	assert.equal(result.created[0], "stories/views/Qux.stories.ts");

	const story = fs.readFileSync(path.join(root, "stories/views/Qux.stories.ts"), "utf8");
	assert.match(story, /from "..\/..\/src\/views\/Qux\/Qux"/);
});

test("generate story Qux --kind component creates only the component story", () => {
	const root = makeTmpProject();
	const result = generateStory(root, "Qux", { kind: "component" });

	assert.equal(result.created.length, 1);
	assert.equal(result.created[0], "stories/components/Qux.stories.ts");

	const story = fs.readFileSync(path.join(root, "stories/components/Qux.stories.ts"), "utf8");
	assert.match(story, /from "..\/..\/src\/components\/Qux\/Qux"/);
});

test("generate story defaults to component kind when --kind omitted", () => {
	const root = makeTmpProject();
	const result = generateStory(root, "Qux", {});

	assert.equal(result.created[0], "stories/components/Qux.stories.ts");
});

// ---------------------------------------------------------------------------
// generate component — view-scoped Parent/Child
// ---------------------------------------------------------------------------

test("generate component ChatView/Composer creates view-scoped flat .ts and story", () => {
	const root = makeTmpProject();
	const result = generateComponent(root, "ChatView/Composer", {});

	const tsPath = "src/views/ChatView/Composer.ts";
	const storyPath = "stories/views/ChatView/Composer.stories.ts";

	assert.ok(result.created.includes(tsPath), `expected ${tsPath} in created`);
	assert.ok(result.created.includes(storyPath), `expected ${storyPath} in created`);

	assert.ok(fs.existsSync(path.join(root, tsPath)), "ts file exists on disk");
	assert.ok(fs.existsSync(path.join(root, storyPath)), "story file exists on disk");

	// No CSS folder: flat file, not in a subdirectory of Composer/
	const tsContent = fs.readFileSync(path.join(root, tsPath), "utf8");
	assert.match(tsContent, /export function Composer/);
	assert.doesNotMatch(tsContent, /import "\.\/Composer\.css"/);
});

test("generate component ChatView/Composer story has kind:component and correct ../../../ import depth", () => {
	const root = makeTmpProject();
	generateComponent(root, "ChatView/Composer", {});

	const story = fs.readFileSync(
		path.join(root, "stories/views/ChatView/Composer.stories.ts"),
		"utf8"
	);
	assert.match(story, /kind: "component"/, "story must have kind: component");
	assert.match(
		story,
		/from "\.\.\/\.\.\/\.\.\/src\/views\/ChatView\/Composer"/,
		"import path must use ../../../ (3 levels up from stories/views/ChatView/)"
	);
	assert.match(
		story,
		/from "\.\.\/\.\.\/\.\.\/tools\/viewer\/stories"/,
		"defineStories import must also use ../../../"
	);
});

test("generate component ChatView/Widget --css creates folder with css in view dir", () => {
	const root = makeTmpProject();
	const result = generateComponent(root, "ChatView/Widget", { css: true });

	const tsPath = "src/views/ChatView/Widget/Widget.ts";
	const cssPath = "src/views/ChatView/Widget/Widget.css";
	const storyPath = "stories/views/ChatView/Widget.stories.ts";

	assert.ok(result.created.includes(tsPath), `expected ${tsPath}`);
	assert.ok(result.created.includes(cssPath), `expected ${cssPath}`);
	assert.ok(result.created.includes(storyPath), `expected ${storyPath}`);

	const tsContent = fs.readFileSync(path.join(root, tsPath), "utf8");
	assert.match(tsContent, /import "\.\/Widget\.css"/);
});

test("generate component Parent/Child story import order: src before tools", () => {
	const root = makeTmpProject();
	generateComponent(root, "ChatView/Composer", {});

	const story = fs.readFileSync(
		path.join(root, "stories/views/ChatView/Composer.stories.ts"),
		"utf8"
	);
	const srcIdx = story.indexOf("../../../src/");
	const toolsIdx = story.indexOf("../../../tools/");
	assert.ok(srcIdx !== -1, "src import not found");
	assert.ok(toolsIdx !== -1, "tools import not found");
	assert.ok(srcIdx < toolsIdx, "src import must come before tools import (biome sort)");
});

// ---------------------------------------------------------------------------
// overwrite protection
// ---------------------------------------------------------------------------

test("calling generateComponent twice for the same name throws", () => {
	const root = makeTmpProject();
	generateComponent(root, "Foo", {});
	assert.throws(
		() => generateComponent(root, "Foo", {}),
		(err) => err instanceof Error && err.message.includes("Foo")
	);
});

test("calling generateView twice for the same name throws", () => {
	const root = makeTmpProject();
	generateView(root, "Bar", {});
	assert.throws(
		() => generateView(root, "Bar", {}),
		(err) => err instanceof Error && err.message.includes("Bar")
	);
});

test("calling generateStory twice for the same name/kind throws", () => {
	const root = makeTmpProject();
	generateStory(root, "Qux", { kind: "view" });
	assert.throws(
		() => generateStory(root, "Qux", { kind: "view" }),
		(err) => err instanceof Error && err.message.includes("Qux")
	);
});

// ---------------------------------------------------------------------------
// generate popover
// ---------------------------------------------------------------------------

test("generate popover Picker creates a wired flat component + story", () => {
	const root = makeTmpProject();
	const result = generatePopover(root, "Picker", {});

	assert.deepEqual(result.created, [
		"src/components/Picker.ts",
		"stories/components/Picker.stories.ts",
	]);

	const ts = fs.readFileSync(path.join(root, "src/components/Picker.ts"), "utf8");
	// Composes the shipped primitives
	assert.match(ts, /import \{ Button \} from "\.\/Button\/Button"/);
	assert.match(ts, /import \{ Popover \} from "\.\/Popover\/Popover"/);
	// Encodes the Arrow wiring lessons: closure anchor (not reactive) + closest()
	assert.match(ts, /let anchor: HTMLElement \| null = null/);
	assert.match(ts, /\(e\.target as HTMLElement\)\.closest\("button"\)/);
	assert.doesNotMatch(ts, /anchor:.*reactive/);
	// Default variant is filterable
	assert.match(ts, /kind: "filterable"/);
});

test("generate popover --variant list uses the list variant", () => {
	const root = makeTmpProject();
	generatePopover(root, "Menu", { variant: "list" });
	const ts = fs.readFileSync(path.join(root, "src/components/Menu.ts"), "utf8");
	assert.match(ts, /kind: "list"/);
	assert.doesNotMatch(ts, /kind: "filterable"/);
});

test("generate popover twice for the same name throws", () => {
	const root = makeTmpProject();
	generatePopover(root, "Dup", {});
	assert.throws(
		() => generatePopover(root, "Dup", {}),
		(err) => err instanceof Error && err.message.includes("Dup")
	);
});
