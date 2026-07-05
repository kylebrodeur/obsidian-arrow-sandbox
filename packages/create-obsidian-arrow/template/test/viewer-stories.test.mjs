import assert from "node:assert/strict";
import { test } from "node:test";
import { defineStories, normalizeVariants, validateStoryDef } from "../tools/viewer/stories.ts";

test("defineStories is an identity that preserves the def", () => {
	const def = { variants: { default: () => "x" } };
	assert.equal(defineStories(def), def);
});

test("validateStoryDef accepts a minimal valid def", () => {
	assert.deepEqual(validateStoryDef({ variants: { default: () => "x" } }), { ok: true });
});

test("validateStoryDef accepts full metadata incl. componentPath override", () => {
	const def = {
		title: "Toggle",
		description: "d",
		componentPath: "src/components/SettingsPanel.ts",
		variants: { on: { render: () => "x", notes: "n" } },
		children: ["other"],
	};
	assert.deepEqual(validateStoryDef(def), { ok: true });
});

test("validateStoryDef rejects non-objects and missing/empty variants", () => {
	assert.equal(validateStoryDef(undefined).ok, false);
	assert.equal(validateStoryDef(null).ok, false);
	assert.equal(validateStoryDef({}).ok, false);
	assert.equal(validateStoryDef({ variants: {} }).ok, false);
});

test("validateStoryDef rejects bad variant values and bad children", () => {
	assert.equal(validateStoryDef({ variants: { a: 42 } }).ok, false);
	assert.equal(validateStoryDef({ variants: { a: { notes: "no render" } } }).ok, false);
	assert.equal(validateStoryDef({ variants: { a: () => "x" }, children: [1] }).ok, false);
});

test("normalizeVariants wraps bare functions and passes objects through", () => {
	const fn = () => "x";
	const out = normalizeVariants({ bare: fn, full: { render: fn, notes: "n" } });
	assert.deepEqual(out.bare, { render: fn });
	assert.equal(out.full.render, fn);
	assert.equal(out.full.notes, "n");
});

test("validateStoryDef accepts kind: view and kind: component", () => {
	const base = { variants: { default: () => {} } };
	assert.deepEqual(validateStoryDef({ ...base, kind: "view" }), { ok: true });
	assert.deepEqual(validateStoryDef({ ...base, kind: "component" }), { ok: true });
});

test("validateStoryDef rejects invalid kind", () => {
	const r = validateStoryDef({ variants: { default: () => {} }, kind: "panel" });
	assert.equal(r.ok, false);
	assert.match(r.reason, /kind/);
});

test("validateStoryDef accepts readableWidth: true and readableWidth: false", () => {
	const base = { variants: { default: () => {} } };
	assert.deepEqual(validateStoryDef({ ...base, readableWidth: true }), { ok: true });
	assert.deepEqual(validateStoryDef({ ...base, readableWidth: false }), { ok: true });
});

test("validateStoryDef rejects invalid readableWidth", () => {
	const r = validateStoryDef({ variants: { default: () => {} }, readableWidth: "wide" });
	assert.equal(r.ok, false);
	assert.match(r.reason, /readableWidth/);
});

test("validateStoryDef accepts fill: true and fill: false", () => {
	const base = { variants: { default: () => {} } };
	assert.deepEqual(validateStoryDef({ ...base, fill: true }), { ok: true });
	assert.deepEqual(validateStoryDef({ ...base, fill: false }), { ok: true });
});

test("validateStoryDef rejects invalid fill", () => {
	const r = validateStoryDef({ variants: { default: () => {} }, fill: "yes" });
	assert.equal(r.ok, false);
	assert.match(r.reason, /fill/);
});

test("validateStoryDef accepts decorator function", () => {
	const r = validateStoryDef({
		variants: { default: () => {} },
		decorator: (c) => c,
	});
	assert.deepEqual(r, { ok: true });
});

test("validateStoryDef rejects non-function decorator", () => {
	const r = validateStoryDef({ variants: { default: () => {} }, decorator: "bad" });
	assert.equal(r.ok, false);
	assert.match(r.reason, /decorator/);
});
