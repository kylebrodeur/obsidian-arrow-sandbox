import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

/**
 * Arrow v1.0.6 footgun guards. Arrow parses html`` templates by treating HTML
 * comments as expression-slot markers, so a *literal* HTML comment inside a
 * template inflates the slot count and throws "Invalid HTML position" at
 * render. Every module under src/ is an Arrow component module, so no literal
 * HTML comment should appear in any of them. (Use JS // comments instead.)
 */

const srcDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src");

function tsFiles(dir) {
	const out = [];
	for (const name of fs.readdirSync(dir)) {
		const full = path.join(dir, name);
		const stat = fs.statSync(full);
		if (stat.isDirectory()) out.push(...tsFiles(full));
		else if (name.endsWith(".ts")) out.push(full);
	}
	return out;
}

test("no literal HTML comments in Arrow template modules", () => {
	const offenders = tsFiles(srcDir).filter((file) =>
		fs.readFileSync(file, "utf8").includes("<!--")
	);
	assert.deepEqual(
		offenders.map((f) => path.relative(srcDir, f)),
		[],
		"HTML comments break Arrow templates — move them to JS // comments"
	);
});

/**
 * Footgun #3 (type-level): an Arrow `@event` handler must type its parameter as
 * `Event`, not a narrowed subtype like `MouseEvent`. Parameter contravariance
 * makes `(e: MouseEvent) => void` fail to assign to Arrow's ArrowExpression
 * (TS2345). `tsc` catches this, but this guard flags the common *inline* form
 * with a clearer message. Fix: type the param `Event` and narrow inside.
 */
const NARROWED_INLINE_HANDLER =
	/@[\w-]+="\$\{\s*(?:async\s*)?\(?[^)]*:\s*(?:Mouse|Keyboard|Pointer|Input|Focus|Touch|Wheel|Drag|Clipboard|Submit|Composition|Animation|Transition|UI)Event\b/;

test("inline @event handlers type the param as Event, not a narrowed subtype", () => {
	const offenders = tsFiles(srcDir).filter((file) =>
		NARROWED_INLINE_HANDLER.test(fs.readFileSync(file, "utf8"))
	);
	assert.deepEqual(
		offenders.map((f) => path.relative(srcDir, f)),
		[],
		"Arrow @event handlers must use (e: Event), not a narrowed subtype (e.g. MouseEvent); narrow inside the handler instead"
	);
});

/**
 * Footgun #4 (type-level): `as unknown as ArrowTemplate` or
 * `as unknown as ArrowExpression` double-cast. This silences TypeScript but
 * renders as [object Object] at runtime for anything that isn't actually an
 * Arrow template. The only legitimate use is DiffViewer.ts (CM6 DOM element).
 */
const ALLOWED_DOUBLE_CAST_FILES = new Set([
	"components/DiffViewer.ts",
	"components/DiffViewer/DiffViewer.ts",
]);

test("no `as unknown as Arrow*` double-cast outside DiffViewer", () => {
	const offenders = tsFiles(srcDir)
		.filter((file) =>
			/as unknown as Arrow(?:Template|Expression)/.test(fs.readFileSync(file, "utf8"))
		)
		.filter((file) => {
			const rel = path.relative(srcDir, file);
			return !ALLOWED_DOUBLE_CAST_FILES.has(rel);
		});
	assert.deepEqual(
		offenders.map((f) => path.relative(srcDir, f)),
		[],
		"`as unknown as ArrowTemplate/ArrowExpression` passes tsc but renders as [object Object] at runtime — remove the cast or add a biome-ignore with justification"
	);
});

/**
 * Footgun #5 (data): story variant render functions must not call Date.now().
 * Story variants must be deterministic — static mock data only. Agents often
 * inject Date.now() thinking it's fine for timestamps; it isn't: the viewer
 * shows a different value on every render and differs from what was tested.
 */
const storiesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "stories");

function storiesFiles(dir) {
	if (!fs.existsSync(dir)) return [];
	const out = [];
	for (const name of fs.readdirSync(dir)) {
		const full = path.join(dir, name);
		const stat = fs.statSync(full);
		if (stat.isDirectory()) out.push(...storiesFiles(full));
		else if (name.endsWith(".stories.ts")) out.push(full);
	}
	return out;
}

test("story variants must not call Date.now()", () => {
	const offenders = storiesFiles(storiesDir).filter((file) =>
		fs.readFileSync(file, "utf8").includes("Date.now()")
	);
	assert.deepEqual(
		offenders.map((f) => path.relative(storiesDir, f)),
		[],
		"Story variants must not call Date.now() — use static mock data from mock-data.ts instead"
	);
});
