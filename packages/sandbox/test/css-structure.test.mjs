import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

/**
 * CSS structure integrity guards.
 *
 * The sandbox has three CSS layers:
 *   oasbox-*  sandbox chrome only (tools/sandbox/sandbox.css) — never port to plugin
 *   oas-*     portable utilities (src/utilities.css) — ships with component ports
 *   oas-diff-viewer  co-located with DiffViewer component (src/components/DiffViewer/DiffViewer.css)
 *
 * These tests ensure classes live in the right layer after the overhaul.
 */

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const utilitiesCSS = fs.readFileSync(path.join(root, "src/utilities.css"), "utf8");
const sandboxCSS = fs.readFileSync(path.join(root, "tools/sandbox/sandbox.css"), "utf8");
const diffViewerCSS = fs.readFileSync(
	path.join(root, "src/components/DiffViewer/DiffViewer.css"),
	"utf8"
);

// Strip block comments from CSS before checking selectors.
function stripComments(css) {
	return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

// ── utilities.css must contain portable classes ──────────────────────────────

test("utilities.css contains portable badge classes", () => {
	assert.ok(utilitiesCSS.includes(".oas-badge {"), "missing .oas-badge");
	assert.ok(utilitiesCSS.includes(".oas-badge.is-live"), "missing .oas-badge.is-live");
	assert.ok(utilitiesCSS.includes(".oas-badge.is-draft"), "missing .oas-badge.is-draft");
});

test("utilities.css contains portable card classes", () => {
	assert.ok(utilitiesCSS.includes(".oas-card {"), "missing .oas-card");
	assert.ok(utilitiesCSS.includes(".oas-card-header"), "missing .oas-card-header");
	assert.ok(utilitiesCSS.includes(".oas-card-body"), "missing .oas-card-body");
});

test("utilities.css contains view/component shell classes", () => {
	assert.ok(utilitiesCSS.includes(".oas-shell-view {"), "missing .oas-shell-view");
	assert.ok(utilitiesCSS.includes(".oas-shell-view-body {"), "missing .oas-shell-view-body");
	assert.ok(utilitiesCSS.includes(".oas-shell-view-header {"), "missing .oas-shell-view-header");
	assert.ok(utilitiesCSS.includes(".oas-shell-panel {"), "missing .oas-shell-panel");
});

test("utilities.css contains EmptyState classes", () => {
	// EmptyState CSS is co-located (src/components/EmptyState/EmptyState.css),
	// but uses oas- prefix so it ports with the component. Verify it exists.
	const emptyStateCSS = fs.readFileSync(
		path.join(root, "src/components/EmptyState/EmptyState.css"),
		"utf8"
	);
	assert.ok(emptyStateCSS.includes(".oas-empty-state {"), "missing .oas-empty-state");
	assert.ok(emptyStateCSS.includes(".oas-empty-title {"), "missing .oas-empty-title");
});

// ── DiffViewer.css must be co-located ────────────────────────────────────────

test("DiffViewer.css is co-located and contains .oas-diff-viewer", () => {
	assert.ok(
		diffViewerCSS.includes(".oas-diff-viewer {"),
		"missing .oas-diff-viewer in DiffViewer.css"
	);
});

// ── sandbox.css must not contain portable classes (they were moved) ───────────

test("sandbox.css does not define .oas-badge (moved to utilities.css)", () => {
	const stripped = stripComments(sandboxCSS);
	assert.ok(
		!stripped.includes(".oas-badge"),
		".oas-badge must not appear in sandbox.css — it lives in utilities.css"
	);
});

test("sandbox.css does not define .oas-card (moved to utilities.css)", () => {
	const stripped = stripComments(sandboxCSS);
	assert.ok(
		!stripped.includes(".oas-card"),
		".oas-card must not appear in sandbox.css — it lives in utilities.css"
	);
});

test("sandbox.css does not define .oas-diff-viewer (moved to DiffViewer.css)", () => {
	const stripped = stripComments(sandboxCSS);
	assert.ok(
		!stripped.includes(".oas-diff-viewer"),
		".oas-diff-viewer must not appear in sandbox.css — it lives in DiffViewer.css"
	);
});

// ── sandbox.css must use oasbox- prefix for all chrome class selectors ────────

test("sandbox.css has no .oas- class selectors (all renamed to oasbox- or moved out)", () => {
	const stripped = stripComments(sandboxCSS);
	// Match lines that start a new rule with .oas- (not .oasbox-)
	const violations = stripped
		.split("\n")
		.filter((line) => /^\s*\.oas-/.test(line) && !/^\s*\.oasbox-/.test(line));
	assert.deepEqual(
		violations,
		[],
		`sandbox.css chrome classes must use oasbox- prefix. oas-* is for portable utilities.\n${violations.join("\n")}`
	);
});
