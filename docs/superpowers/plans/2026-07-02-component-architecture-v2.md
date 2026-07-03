# Component Architecture v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish a clear view/component directory structure, split the story viewer into details panel + component canvas, add `kind`/`decorator` to stories, introduce view shell primitives, enforce CSS and import boundaries via lint scripts, provide scaffolding scripts, and add a PostCSS prefix pipeline for porting.

**Architecture:** Four independent layers: (1) story type system + viewer layout, (2) view shell primitives + scaffolding, (3) CSS lint + import enforcement, (4) PostCSS porting pipeline. Each layer is independently shippable. The spec is at `docs/superpowers/specs/2026-07-02-component-architecture-v2.md`.

**Tech Stack:** Arrow.js v1.0.6, TypeScript, Vite, Node.js built-in `fs`/`path` for scripts, PostCSS (new dep for Task 10 only), Biome, `node:test`

## Subagent distribution

The 11 tasks fall into 5 waves. Tasks within the same wave touch non-overlapping files and can be dispatched as parallel subagents.

```
Wave 1 — foundation (sequential chain, one subagent at a time)
  T1  kind/decorator types          → tools/viewer/stories.ts, discovery.ts, tests
  T2  StoryPage split               → tools/viewer/StoryPage.ts, router/routeToPage.ts
  T3  Two-panel client layout       → tools/router/client.ts, sandbox/sandbox.css

Wave 2 — independent (dispatch all four in parallel after T1 completes)
  T4  Shell primitives              → src/components/EmptyState/, LoadingState.ts, icons.ts
  T5  Scaffolding scripts           → scripts/create-component.mjs, create-view.mjs
  T6  Orphaned CSS lint             → scripts/check-orphaned-css.mjs
  T10 Scope class lint              → scripts/check-scope-classes.mjs

Wave 3 — depends on lint convention being established (after Wave 2)
  T7  Import boundary lint          → scripts/check-view-imports.mjs
  T8  PostCSS pipeline              → scripts/port-css.mjs, porting.config.example.json

Wave 4 — docs (after all implementation tasks complete)
  T9  Architecture docs             → AGENTS.md, README.md, docs/workflow.md

Wave 5 — skills (after T9, uses its content as the source of truth)
  T11 Skills + refactor findings    → all skills/*/SKILL.md files
```

**Dispatch notes:**
- T2 depends on T1 completing — `DiscoveredStory.kind` must exist before StoryPage reads it.
- T3 depends on T2 completing — `Page.canvas` must exist before `client.ts` reads it.
- T4, T5, T6, T10 are fully independent. Run all four in parallel after T1.
- T7 and T8 can run in parallel with each other after Wave 2.
- T9 must read the final state of all implementation tasks. Run it after Waves 1–3.
- T11 must read T9's docs to stay consistent. Run it after T9.

**Model recommendations:**
- T1, T2, T3: sonnet (type system + viewer logic — judgment required)
- T4: haiku (shell primitives — well-specified, low complexity)
- T5: sonnet (scaffolding scripts — path logic needs care)
- T6, T7, T10: haiku (lint scripts — mechanical, well-specified)
- T8: sonnet (PostCSS — non-trivial transform logic)
- T9: sonnet (docs — needs synthesis of all prior tasks)
- T11: opus (skills rewrite — judgment on composition methodology wording)

---

## Global Constraints

- Arrow template rules: no HTML comments inside `html\`\``; attribute expressions must be the entire value; `${() => x}` for reactive, `${x}` for static; event handlers typed `(e: Event)` not narrowed subtypes
- Biome formatting: tabs, width 100, double quotes, semicolons — run `pnpm biome check --write` before committing
- Pre-commit hook runs Biome + typecheck — commits must be clean
- Test runner: `node --experimental-strip-types --test test/**/*.test.mjs`
- CI: `pnpm run ci` (biome + typecheck + tests + build) must be green before each commit
- Template sync: run `pnpm create:sync` before the final commit of each task
- No "Co-Authored-By Claude" in commit messages
- New `src/components/` and `src/views/` directories hold user code — scaffold tooling only creates stubs; never touch existing user files
- `porting.config.json` is user-owned (not managed by `create-obsidian-arrow update`)

---

### Task 1: `kind` + `decorator` fields on StoryDef and DiscoveredStory

**Files:**
- Modify: `tools/viewer/stories.ts`
- Modify: `tools/viewer/discovery.ts`
- Modify: `test/viewer-stories.test.mjs`
- Modify: `test/viewer-derive.test.mjs`

**Interfaces:**
- Produces: `StoryDef.kind?: "view" | "component"`, `StoryDef.decorator?: (content: ArrowExpression) => ArrowExpression`
- Produces: `DiscoveredStory.kind: "view" | "component"`, `DiscoveredStory.decorator?: ...`
- Later tasks consume `story.kind` and `story.decorator`

- [ ] **Step 1: Add failing tests for `kind` and `decorator` validation**

In `test/viewer-stories.test.mjs`, add:

```js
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
```

- [ ] **Step 2: Run tests to confirm they fail**

```sh
cd /path/to/project && node --experimental-strip-types --test test/viewer-stories.test.mjs
```
Expected: 4 new failures — `kind` and `decorator` not yet on the interface.

- [ ] **Step 3: Add `kind` and `decorator` to `StoryDef` in `tools/viewer/stories.ts`**

```ts
export interface StoryDef {
  title?: string;
  description?: string;
  status?: "live" | "draft";
  /** "view" = full pane frame. "component" = centered canvas with separate details panel.
   *  Auto-detected from stories/ path if omitted. */
  kind?: "view" | "component";
  /** Wraps the rendered variant — use for ancestor class context.
   *  Example: (content) => html`<div class="my-shell">${content}</div>` */
  decorator?: (content: ArrowExpression) => ArrowExpression;
  variants: Record<string, VariantInput>;
  children?: string[];
  componentPath?: string;
}
```

Add to `validateStoryDef` (after the `status` check):

```ts
if ("kind" in def) {
  if (def.kind !== "view" && def.kind !== "component") {
    return { ok: false, reason: '"kind" must be "view" or "component"' };
  }
}
if ("decorator" in def) {
  if (typeof def.decorator !== "function") {
    return { ok: false, reason: '"decorator" must be a function' };
  }
}
```

- [ ] **Step 4: Run tests — confirm they pass**

```sh
node --experimental-strip-types --test test/viewer-stories.test.mjs
```
Expected: all pass including the 4 new tests.

- [ ] **Step 5: Add `kind` and `decorator` to `DiscoveredStory` in `tools/viewer/discovery.ts`**

Add to the interface:
```ts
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
  decorator?: (content: ArrowExpression) => ArrowExpression;
}
```

In the build loop, after `status`:
```ts
const autoKind = meta.storiesPath.startsWith("stories/views/") ? "view" : "component";
stories.push({
  // … existing fields …
  kind: def.kind ?? autoKind,
  decorator: def.decorator,
});
```

- [ ] **Step 6: Add derive test for auto-kind detection**

In `test/viewer-derive.test.mjs`, add:

```js
test("storyMetaFromGlobKey: stories/views/ path auto-kind is view", () => {
  const meta = storyMetaFromGlobKey("../../stories/views/ChatView.stories.ts");
  // auto-kind logic lives in discovery.ts, not derive.ts — just confirm storiesPath prefix
  assert.ok(meta.storiesPath.startsWith("stories/views/"));
});
```

- [ ] **Step 7: Run full CI**

```sh
pnpm run ci
```
Expected: all green.

- [ ] **Step 8: Sync template and commit**

```sh
pnpm create:sync
git add -A
git commit -m "feat(stories): add kind and decorator fields to StoryDef and DiscoveredStory"
```

---

### Task 2: Split StoryPage into details panel and canvas

**Files:**
- Modify: `tools/viewer/StoryPage.ts`

**Interfaces:**
- Consumes: `DiscoveredStory.kind`, `DiscoveredStory.decorator` (from Task 1)
- Produces:
  - `StoryPageView(story, variantName): ArrowExpression` — full page for kind: "view" (current behavior)
  - `StoryPageDetails(story, variantName): ArrowExpression` — metadata panel only
  - `StoryPageCanvas(story, variantName): ArrowExpression` — rendered component only, decorator applied

- [ ] **Step 1: Read current `tools/viewer/StoryPage.ts` in full before editing**

Confirm the current export is `StoryPage(story, variantName)` returning `ArrowExpression`.

- [ ] **Step 2: Refactor `tools/viewer/StoryPage.ts`**

Replace the current single export with three:

```ts
import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import type { DiscoveredStory } from "./discovery";
import { findStory } from "./discovery";

export function copyText(text: string): void {
  void navigator.clipboard?.writeText(text);
}

function pathRow(label: string, path: string): ArrowExpression {
  return html`
    <div class="oas-story-path">
      <span class="oas-path-label">${label}</span>
      <code>${path}</code>
      <button class="oas-copy" @click="${() => copyText(path)}">Copy</button>
    </div>
  `;
}

/** Metadata panel: title, status, variant tabs, notes, paths, children.
 *  No rendered component — used for kind: "component" left panel. */
export function StoryPageDetails(story: DiscoveredStory, variantName: string): ArrowExpression {
  const variantNames = Object.keys(story.variants);
  const variant = story.variants[variantName];
  return html`
    <div class="oas-story">
      <div class="setting-item setting-item-heading">
        <div class="setting-item-info">
          <div class="setting-item-name">
            ${story.title}
            ${story.status === "live"
              ? html`<span class="oas-badge is-live">live</span>`
              : html`<span class="oas-badge is-draft">draft</span>`}
          </div>
          ${story.description
            ? html`<div class="setting-item-description">${story.description}</div>`
            : ""}
        </div>
      </div>
      <div class="oas-story-meta">
        ${pathRow("component", story.componentPath)}
        ${pathRow("stories", story.storiesPath)}
      </div>
      <div class="oas-variants">
        ${variantNames.map((name) => {
          const cls = name === variantName ? "oas-variant is-active" : "oas-variant";
          const href = "/components/" + story.slug + "?variant=" + encodeURIComponent(name);
          return html`<a class="${cls}" href="${href}">${name}</a>`;
        })}
      </div>
      ${variant?.notes ? html`<div class="oas-story-notes">${variant.notes}</div>` : ""}
      ${story.children.length > 0
        ? html`<div class="oas-story-children">
            ${story.children.map((slug) => {
              const child = findStory(slug);
              return child
                ? html`<a class="oas-child" href="${"/components/" + slug}">${child.title} →</a>`
                : html`<span class="oas-child-missing">${slug} (missing story)</span>`;
            })}
          </div>`
        : ""}
    </div>
  `;
}

/** Rendered component only — decorator applied if present.
 *  Used for kind: "component" canvas area. */
export function StoryPageCanvas(story: DiscoveredStory, variantName: string): ArrowExpression {
  const variant = story.variants[variantName];
  const rendered = variant
    ? variant.render()
    : html`<div class="oas-story-missing">No variant "${variantName}" — pick one above.</div>`;
  return story.decorator ? story.decorator(rendered) : rendered;
}

/** Full story page: details + canvas together.
 *  Used for kind: "view" — preserves current behavior. */
export function StoryPageView(story: DiscoveredStory, variantName: string): ArrowExpression {
  return html`
    <div class="oas-story">
      ${StoryPageDetails(story, variantName)}
      <div class="oas-story-canvas">
        ${StoryPageCanvas(story, variantName)}
      </div>
    </div>
  `;
}
```

- [ ] **Step 3: Run typecheck**

```sh
pnpm typecheck
```
Expected: errors because `routeToPage.ts` still imports `StoryPage` (the old export). Fix in next step.

- [ ] **Step 4: Update `tools/router/routeToPage.ts` to use new exports**

Replace:
```ts
import { StoryPage } from "../viewer/StoryPage";
```
With:
```ts
import { StoryPageCanvas, StoryPageDetails, StoryPageView } from "../viewer/StoryPage";
```

For the story route, replace the existing return:
```ts
// kind: "view" → full page in the frame
if (story.kind === "view") {
  return {
    status: story.variants[variantName] ? 200 : 404,
    title: `${story.title} · ${APP_NAME}`,
    view: StoryPageView(story, variantName),
    sidebar: ViewerSidebar(`/components/${story.slug}`),
  };
}
// kind: "component" → details in frame, canvas separate
return {
  status: story.variants[variantName] ? 200 : 404,
  title: `${story.title} · ${APP_NAME}`,
  view: StoryPageDetails(story, variantName),
  sidebar: ViewerSidebar(`/components/${story.slug}`),
  canvas: StoryPageCanvas(story, variantName),
};
```

Also add `canvas?: ArrowExpression` to the `Page` interface in the same file:
```ts
export interface Page {
  status: number;
  title: string;
  view: ArrowExpression;
  sidebar?: ArrowExpression;
  canvas?: ArrowExpression;
}
```

- [ ] **Step 5: Run typecheck**

```sh
pnpm typecheck
```
Expected: clean (or `canvas` not handled in `client.ts` yet — that's fine, next task).

- [ ] **Step 6: Run full CI**

```sh
pnpm run ci
```
Expected: green. The canvas is not rendered yet (client.ts still ignores it) — visual gap is expected.

- [ ] **Step 7: Sync template and commit**

```sh
pnpm create:sync
git add -A
git commit -m "feat(viewer): split StoryPage into View/Details/Canvas; add canvas to Page interface"
```

---

### Task 3: Two-panel layout in client.ts + StoryCanvas component

**Files:**
- Modify: `tools/router/client.ts`
- Modify: `tools/sandbox/sandbox.css`

**Interfaces:**
- Consumes: `Page.canvas` (from Task 2)
- Produces: component stories render in a centered canvas to the right of the frame

- [ ] **Step 1: Read `tools/router/client.ts` and `tools/sandbox/sandbox.css` before editing**

Confirm the `render` function in `client.ts` and the `.oas-stage` / `.oas-frame` CSS rules.

- [ ] **Step 2: Update `client.ts` render to handle canvas**

In the `render` function, replace the content construction:

```ts
const render = (url: string): void => {
  let resolved = routeToPage(url);
  for (let hops = 0; "redirect" in resolved && hops < 3; hops++) {
    window.history.replaceState({}, "", resolved.redirect);
    resolved = routeToPage(resolved.redirect);
  }
  if ("redirect" in resolved) return;
  const page: Page = resolved;
  document.title = page.title;
  root.replaceChildren();

  let content: ArrowExpression;
  if (page.sidebar && page.canvas) {
    // Component kind: sidebar + details frame + canvas area
    content = html`${page.sidebar}${Frame(page.title, page.view)}${ComponentCanvas(page.canvas)}`;
  } else if (page.sidebar) {
    // View kind or any page with sidebar but no canvas
    content = html`${page.sidebar}${Frame(page.title, page.view)}`;
  } else {
    content = Frame(page.title, page.view);
  }
  Shell(content)(root);
};
```

Add `ComponentCanvas` function to `client.ts`:

```ts
function ComponentCanvas(content: ArrowExpression): ArrowExpression {
  return html`<div class="oas-component-canvas">${content}</div>`;
}
```

- [ ] **Step 3: Add `.oas-component-canvas` CSS to `tools/sandbox/sandbox.css`**

After the `.oas-frame.workspace-leaf` rule, add:

```css
/* Component canvas — fills remaining stage width for kind: "component" stories */
.oas-component-canvas {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--size-4-4);
  overflow: auto;
  background: var(--background-secondary);
}
```

- [ ] **Step 4: Start `pnpm dev` and verify the two layouts**

Open the sandbox in the browser:
1. Navigate to a `kind: "component"` story (e.g., `/components/toggle`) — confirm: details panel on left in the frame, component rendered centered in the canvas area to the right.
2. Navigate to a `kind: "view"` story (e.g., `/components/settings-panel`) — confirm: full-page layout unchanged, no canvas div visible.
3. Navigate to `/reference` — confirm: unchanged.
4. Check browser console is clean.

- [ ] **Step 5: Run full CI**

```sh
pnpm run ci
```
Expected: green.

- [ ] **Step 6: Sync template and commit**

```sh
pnpm create:sync
git add -A
git commit -m "feat(viewer): two-panel layout for component kind — details frame + centered canvas"
```

---

### Task 4: View shell primitives — EmptyState, LoadingState, icons.ts

**Files:**
- Create: `src/components/EmptyState/EmptyState.ts`
- Create: `src/components/EmptyState/EmptyState.css`
- Create: `src/components/LoadingState.ts`
- Create: `src/components/icons.ts`
- Create: `stories/components/EmptyState.stories.ts`
- Create: `stories/components/LoadingState.stories.ts`

**Interfaces:**
- Produces:
  ```ts
  // icons.ts
  export const ICON_MAP: Record<string, string>
  export function icon(name: string): string

  // EmptyState.ts
  export interface EmptyStateOptions {
    icon?: string;
    title: string;
    description?: string;
    action?: { label: string; onClick: () => void };
  }
  export function EmptyState(options: EmptyStateOptions): ArrowExpression

  // LoadingState.ts
  export function LoadingState(message?: string): ArrowExpression
  ```

- [ ] **Step 1: Create `src/components/icons.ts`**

```ts
import type { ArrowExpression } from "@arrow-js/core";

export const ICON_MAP: Record<string, string> = {
  check: "✓",
  x: "✕",
  "chevron-right": "›",
  "chevron-down": "⌄",
  loader: "◌",
  search: "⌕",
  file: "◻",
  folder: "◱",
  info: "ℹ",
  warning: "⚠",
  error: "✕",
};

export function icon(name: string): string {
  return ICON_MAP[name] ?? "•";
}
```

- [ ] **Step 2: Create `src/components/EmptyState/EmptyState.ts`**

```ts
import "./EmptyState.css";
import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import { icon } from "../icons";

export interface EmptyStateOptions {
  icon?: string;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState(options: EmptyStateOptions): ArrowExpression {
  return html`
    <div class="empty-state">
      ${options.icon ? html`<div class="empty-state-icon">${icon(options.icon)}</div>` : ""}
      <div class="empty-state-title">${options.title}</div>
      ${options.description
        ? html`<div class="empty-state-description">${options.description}</div>`
        : ""}
      ${options.action
        ? html`<button class="mod-cta empty-state-action" @click="${options.action.onClick}">
            ${options.action.label}
          </button>`
        : ""}
    </div>
  `;
}
```

- [ ] **Step 3: Create `src/components/EmptyState/EmptyState.css`**

```css
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--size-4-2);
  padding: var(--size-4-4);
  text-align: center;
  color: var(--text-muted);
}

.empty-state-icon {
  font-size: var(--font-ui-larger, 2rem);
  line-height: 1;
  color: var(--text-faint);
}

.empty-state-title {
  font-size: var(--font-ui-medium);
  font-weight: var(--font-semibold);
  color: var(--text-normal);
}

.empty-state-description {
  font-size: var(--font-ui-small);
  max-width: 280px;
}

.empty-state-action {
  margin-top: var(--size-4-2);
}
```

- [ ] **Step 4: Create `src/components/LoadingState.ts`**

```ts
import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import { icon } from "./icons";

export function LoadingState(message?: string): ArrowExpression {
  return html`
    <div class="oas-flex oas-flex-col oas-items-center oas-gap-2 oas-p-4 oas-text-muted">
      <span>${icon("loader")}</span>
      ${message ? html`<span class="oas-text-sm">${message}</span>` : ""}
    </div>
  `;
}
```

- [ ] **Step 5: Create story files**

`stories/components/EmptyState.stories.ts`:
```ts
import { defineStories } from "../../tools/viewer/stories";
import { EmptyState } from "../../src/components/EmptyState/EmptyState";

export default defineStories({
  description: "Reusable empty state for any view — icon, title, description, optional action.",
  status: "live",
  variants: {
    default: () => EmptyState({ title: "Nothing here yet" }),
    "with description": () => EmptyState({
      icon: "file",
      title: "No files found",
      description: "Try a different search or create a new file.",
    }),
    "with action": () => EmptyState({
      icon: "search",
      title: "No results",
      description: "Your search returned no matches.",
      action: { label: "Clear search", onClick: () => {} },
    }),
  },
});
```

`stories/components/LoadingState.stories.ts`:
```ts
import { defineStories } from "../../tools/viewer/stories";
import { LoadingState } from "../../src/components/LoadingState";

export default defineStories({
  description: "Loading indicator for async view content.",
  status: "live",
  variants: {
    default: () => LoadingState(),
    "with message": () => LoadingState("Loading sessions…"),
  },
});
```

- [ ] **Step 6: Verify in browser**

```sh
pnpm dev
```

Navigate to `/components/empty-state` and `/components/loading-state`. Confirm each variant renders correctly in the component canvas. Console clean.

- [ ] **Step 7: Run full CI**

```sh
pnpm run ci
```
Expected: green.

- [ ] **Step 8: Sync template and commit**

```sh
pnpm create:sync
git add -A
git commit -m "feat: view shell primitives — EmptyState, LoadingState, shared icons.ts"
```

---

### Task 5: Scaffolding scripts — create:component and create:view

**Files:**
- Create: `scripts/create-component.mjs`
- Create: `scripts/create-view.mjs`
- Modify: `package.json` (add scripts)

**Interfaces:**
- Produces:
  ```sh
  pnpm create:component <Name>                  # src/components/Name/ or .ts
  pnpm create:component <ViewName>/<Name>       # src/views/ViewName/Name.ts (flat)
  pnpm create:component <ViewName>/<Name> --css # src/views/ViewName/Name/ with CSS
  pnpm create:view <ViewName>                   # src/views/ViewName/
  ```

- [ ] **Step 1: Create `scripts/create-component.mjs`**

```js
#!/usr/bin/env node
/**
 * Usage:
 *   pnpm create:component Composer                  → src/components/Composer/ (with CSS)
 *   pnpm create:component icons                     → src/components/icons.ts (flat, no args)
 *   pnpm create:component ChatView/ChatComposer      → src/views/ChatView/ChatComposer.ts (flat)
 *   pnpm create:component ChatView/Widget --css      → src/views/ChatView/Widget/ (with CSS)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const flags = process.argv.slice(2).filter((a) => a.startsWith("--"));
const withCss = flags.includes("--css");

if (!args[0]) {
  console.error("Usage: pnpm create:component <[ViewName/]ComponentName> [--css]");
  process.exit(1);
}

const parts = args[0].split("/");
const componentName = parts.pop();
const parentView = parts[0]; // e.g. "ChatView" or undefined

let srcDir, storyPath, isFolder;

if (parentView) {
  // View-specific: flat by default, folder with --css
  const viewDir = path.join(root, "src", "views", parentView);
  isFolder = withCss;
  srcDir = isFolder
    ? path.join(viewDir, componentName)
    : viewDir;
  storyPath = path.join(root, "stories", "views", parentView, `${componentName}.stories.ts`);
} else {
  // Primitive: folder with CSS by default
  isFolder = true;
  srcDir = path.join(root, "src", "components", componentName);
  storyPath = path.join(root, "stories", "components", `${componentName}.stories.ts`);
}

const tsFile = isFolder
  ? path.join(srcDir, `${componentName}.ts`)
  : path.join(srcDir, `${componentName}.ts`);
const cssFile = isFolder ? path.join(srcDir, `${componentName}.css`) : null;

// Component .ts stub
const cssImport = cssFile ? `import "./${componentName}.css";\n` : "";
const tsContent = `${cssImport}import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";

export function ${componentName}(): ArrowExpression {
\treturn html\`<div class="${componentName.replace(/([A-Z])/g, (m, l, i) => (i ? "-" : "") + l.toLowerCase()).replace(/^-/, "")}">TODO</div>\`;
}
`;

// Story stub
const importPath = parentView
  ? `../../tools/viewer/stories`
  : `../../tools/viewer/stories`;
const componentImport = parentView
  ? `../../src/views/${parentView}/${componentName}`
  : `../../src/components/${isFolder ? componentName + "/" : ""}${componentName}`;
const kindLine = parentView ? `\tkind: "component",\n` : "";

const storyContent = `import { defineStories } from "${importPath}";
import { ${componentName} } from "${componentImport}";

export default defineStories({
${kindLine}\tdescription: "TODO: describe ${componentName}.",
\tstatus: "draft",
\tvariants: {
\t\tdefault: () => ${componentName}(),
\t},
});
`;

// Write files
if (isFolder) fs.mkdirSync(srcDir, { recursive: true });
else fs.mkdirSync(path.dirname(tsFile), { recursive: true });

if (fs.existsSync(tsFile)) { console.error(`Already exists: ${tsFile}`); process.exit(1); }

fs.writeFileSync(tsFile, tsContent);
console.log(`Created: ${path.relative(root, tsFile)}`);

if (cssFile) {
  fs.writeFileSync(cssFile, `/* ${componentName} styles */\n`);
  console.log(`Created: ${path.relative(root, cssFile)}`);
}

fs.mkdirSync(path.dirname(storyPath), { recursive: true });
if (!fs.existsSync(storyPath)) {
  fs.writeFileSync(storyPath, storyContent);
  console.log(`Created: ${path.relative(root, storyPath)}`);
} else {
  console.log(`Story already exists, skipped: ${path.relative(root, storyPath)}`);
}
```

- [ ] **Step 2: Create `scripts/create-view.mjs`**

```js
#!/usr/bin/env node
/**
 * Usage:
 *   pnpm create:view ChatView   → src/views/ChatView/ + stories/views/ChatView.stories.ts
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const viewName = process.argv[2];

if (!viewName) {
  console.error("Usage: pnpm create:view <ViewName>");
  process.exit(1);
}

const viewDir = path.join(root, "src", "views", viewName);
const storyDir = path.join(root, "stories", "views");

if (fs.existsSync(viewDir)) {
  console.error(`Already exists: src/views/${viewName}/`);
  process.exit(1);
}

fs.mkdirSync(viewDir, { recursive: true });
fs.mkdirSync(storyDir, { recursive: true });

const tsContent = `import "./\${viewName}.css";
import { component, html } from "@arrow-js/core";
import type { ArrowTemplate } from "@arrow-js/core";

export const ${viewName} = component((): ArrowTemplate => {
\treturn html\`
\t\t<div class="oas-settings">
\t\t\t<div class="setting-item setting-item-heading">
\t\t\t\t<div class="setting-item-info">
\t\t\t\t\t<div class="setting-item-name">${viewName}</div>
\t\t\t\t</div>
\t\t\t</div>
\t\t</div>
\t\`;
});
`.replace(/\$\{viewName\}/g, viewName);

const cssContent = `/* ${viewName} layout and chrome */\n`;

const stateContent = `import { reactive } from "@arrow-js/core";

export const state = reactive({
\t// TODO: add view state
});
`;

const storyContent = `import { defineStories } from "../../tools/viewer/stories";
import { ${viewName} } from "../../src/views/${viewName}/${viewName}";

export default defineStories({
\tkind: "view",
\tdescription: "TODO: describe ${viewName}.",
\tstatus: "draft",
\tvariants: {
\t\tdefault: () => ${viewName}(),
\t},
});
`;

fs.writeFileSync(path.join(viewDir, `${viewName}.ts`), tsContent);
fs.writeFileSync(path.join(viewDir, `${viewName}.css`), cssContent);
fs.writeFileSync(path.join(viewDir, "state.ts"), stateContent);
fs.writeFileSync(path.join(storyDir, `${viewName}.stories.ts`), storyContent);

console.log(`Created src/views/${viewName}/`);
console.log(`  ${viewName}.ts, ${viewName}.css, state.ts`);
console.log(`Created stories/views/${viewName}.stories.ts`);
```

- [ ] **Step 3: Add scripts to `package.json`**

In `package.json`, add to `"scripts"`:
```json
"create:component": "node scripts/create-component.mjs",
"create:view": "node scripts/create-view.mjs"
```

- [ ] **Step 4: Test the scripts**

```sh
# Test create:component for a primitive
node scripts/create-component.mjs TestWidget
# Expect: src/components/TestWidget/TestWidget.ts + TestWidget.css + stories/components/TestWidget.stories.ts

# Test create:component for a view-specific component
node scripts/create-component.mjs ChatView/TestCard
# Expect: src/views/ChatView/TestCard.ts + stories/views/ChatView/TestCard.stories.ts

# Test create:view
node scripts/create-view.mjs TestView
# Expect: src/views/TestView/TestView.ts + TestView.css + state.ts + stories/views/TestView.stories.ts

# Verify they typecheck
pnpm typecheck
```

- [ ] **Step 5: Clean up test files**

```sh
rm -rf src/components/TestWidget src/views/ChatView/TestCard.ts src/views/TestView
rm -f stories/components/TestWidget.stories.ts stories/views/ChatView/TestCard.stories.ts stories/views/TestView.stories.ts
```

- [ ] **Step 6: Run full CI**

```sh
pnpm run ci
```
Expected: green.

- [ ] **Step 7: Sync template and commit**

```sh
pnpm create:sync
git add -A
git commit -m "feat: scaffolding scripts — create:component and create:view"
```

---

### Task 6: Orphaned CSS lint script

**Files:**
- Create: `scripts/check-orphaned-css.mjs`
- Modify: `package.json` (add `check:css` script)

**Interfaces:**
- Produces: `pnpm check:css` exits 0 if no orphaned CSS, 1 with report if any found

- [ ] **Step 1: Create `scripts/check-orphaned-css.mjs`**

```js
#!/usr/bin/env node
/**
 * Finds .css files under src/ that have no TypeScript importer.
 * A .css file with no importer is dead CSS — safe to delete.
 * Exit 1 on violations.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src");

function walk(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, results);
    else results.push(full);
  }
  return results;
}

const allFiles = walk(srcDir);
const cssFiles = allFiles.filter((f) => f.endsWith(".css"));
const tsFiles = allFiles.filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));

// Build a set of all imported CSS paths (resolved)
const importedCss = new Set();
const importRe = /import\s+["']([^"']+\.css)["']/g;

for (const tsFile of tsFiles) {
  const content = fs.readFileSync(tsFile, "utf8");
  let m;
  importRe.lastIndex = 0;
  while ((m = importRe.exec(content)) !== null) {
    const resolved = path.resolve(path.dirname(tsFile), m[1]);
    importedCss.add(resolved);
  }
}

const orphaned = cssFiles.filter((f) => !importedCss.has(f));

if (orphaned.length === 0) {
  console.log("check:css — no orphaned CSS files found ✓");
  process.exit(0);
}

console.error(`check:css — ${orphaned.length} orphaned CSS file(s) found:`);
for (const f of orphaned) {
  console.error(`  ${path.relative(root, f)}`);
}
console.error("Each .css file must be imported by a .ts file in the same directory.");
process.exit(1);
```

- [ ] **Step 2: Add to `package.json`**

```json
"check:css": "node scripts/check-orphaned-css.mjs",
"check": "pnpm biome check . && pnpm typecheck && pnpm test && pnpm check:css"
```

Replace the existing `check` script with the version that includes `check:css`.

- [ ] **Step 3: Verify the script works on the current codebase**

```sh
node scripts/check-orphaned-css.mjs
```

If `tools/sandbox/sandbox.css` is imported via `src/main.ts` with `import "../tools/sandbox/sandbox.css"`, it should pass. If any CSS files in `src/` lack importers, fix them (add the import or delete the file).

- [ ] **Step 4: Run full CI**

```sh
pnpm run ci
```
Expected: green.

- [ ] **Step 5: Sync template and commit**

```sh
pnpm create:sync
git add -A
git commit -m "feat: check:css script — detects orphaned CSS files with no importer"
```

---

### Task 7: Import enforcement lint script

**Files:**
- Create: `scripts/check-view-imports.mjs`
- Modify: `package.json` (add `check:imports` script and include in `check`)

**Interfaces:**
- Produces: `pnpm check:imports` reports cross-view imports and over-used view-folder components

- [ ] **Step 1: Create `scripts/check-view-imports.mjs`**

```js
#!/usr/bin/env node
/**
 * Two checks:
 * 1. Cross-view boundary: files inside src/views/<View>/ must not be imported
 *    from outside src/views/<View>/. Exit 1 on violation.
 * 2. Primitive promotion: files inside any src/views/<View>/ imported by 2+
 *    different view directories — suggest promotion to src/components/.
 *    Warning only, exit 0.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src");
const viewsDir = path.join(srcDir, "views");

function walk(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, results);
    else if (entry.name.endsWith(".ts")) results.push(full);
  }
  return results;
}

const allTs = walk(srcDir);

// Map: absolute path → set of view directories that import it
const importedBy = new Map();

const importRe = /(?:import|from)\s+["']([^"']+)["']/g;

for (const file of allTs) {
  const content = fs.readFileSync(file, "utf8");
  let m;
  importRe.lastIndex = 0;
  while ((m = importRe.exec(content)) !== null) {
    const imp = m[1];
    if (!imp.startsWith(".")) continue;
    const resolved = path.resolve(path.dirname(file), imp) + (imp.endsWith(".ts") ? "" : ".ts");
    if (!importedBy.has(resolved)) importedBy.set(resolved, new Set());
    importedBy.get(resolved).add(file);
  }
}

// Get all view directories
const viewDirs = fs.existsSync(viewsDir)
  ? fs.readdirSync(viewsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => path.join(viewsDir, e.name))
  : [];

let violations = 0;
const promotionCandidates = [];

for (const viewDir of viewDirs) {
  const viewFiles = walk(viewDir);
  for (const viewFile of viewFiles) {
    const importers = importedBy.get(viewFile) ?? new Set();
    
    // Check 1: any importer outside this view dir?
    for (const importer of importers) {
      if (!importer.startsWith(viewDir)) {
        console.error(
          `VIOLATION: ${path.relative(root, viewFile)} imported from outside its view folder:\n` +
          `  by ${path.relative(root, importer)}`
        );
        violations++;
      }
    }
    
    // Check 2: imported by 2+ different view dirs?
    const importingViewDirs = new Set(
      [...importers]
        .map((imp) => {
          const rel = path.relative(viewsDir, imp);
          return rel.includes("/") ? path.join(viewsDir, rel.split("/")[0]) : null;
        })
        .filter(Boolean)
    );
    if (importingViewDirs.size >= 2) {
      promotionCandidates.push({
        file: path.relative(root, viewFile),
        importedBy: importingViewDirs.size,
      });
    }
  }
}

if (promotionCandidates.length > 0) {
  console.warn("\nPromotion candidates (used in 2+ view directories — consider moving to src/components/):");
  for (const c of promotionCandidates) {
    console.warn(`  ${c.file}  (${c.importedBy} view directories)`);
  }
}

if (violations > 0) {
  console.error(`\ncheck:imports — ${violations} cross-view boundary violation(s). Move the file to src/components/ or keep it internal.`);
  process.exit(1);
}

console.log("check:imports — no cross-view boundary violations ✓");
process.exit(0);
```

- [ ] **Step 2: Add to `package.json`**

```json
"check:imports": "node scripts/check-view-imports.mjs",
"check": "pnpm biome check . && pnpm typecheck && pnpm test && pnpm check:css && pnpm check:imports"
```

- [ ] **Step 3: Verify on current codebase**

```sh
node scripts/check-view-imports.mjs
```

Expected: no violations (no `src/views/` directory yet in the scaffold — the script handles the missing dir gracefully).

- [ ] **Step 4: Run full CI**

```sh
pnpm run ci
```
Expected: green.

- [ ] **Step 5: Sync template and commit**

```sh
pnpm create:sync
git add -A
git commit -m "feat: check:imports — cross-view boundary lint + primitive promotion detector"
```

---

### Task 8: PostCSS prefix pipeline

**Files:**
- Create: `scripts/port-css.mjs`
- Create: `porting.config.json` (template version — user will customize)
- Modify: `package.json` (add `port:css` script)
- Note: `porting.config.json` is user-owned — add to `sync-template.mjs` EXCLUDE list

**Interfaces:**
- Produces: `pnpm port:css` reads `porting.config.json`, prefixes all component CSS, writes to `port-output/css/`

- [ ] **Step 1: Install PostCSS**

```sh
pnpm add -D postcss
```

Confirm it's in `devDependencies`.

- [ ] **Step 2: Create `porting.config.json`**

This file is the template default — users copy and customize it:
```json
{
  "cssPrefix": "my-plugin-",
  "viewSubScope": false,
  "include": ["src/components/**/*.css", "src/views/**/*.css"],
  "outDir": "port-output/css"
}
```

- [ ] **Step 3: Create `scripts/port-css.mjs`**

```js
#!/usr/bin/env node
/**
 * PostCSS prefix pipeline — port time only, never modifies source files.
 *
 * Usage: pnpm port:css
 *
 * Reads porting.config.json, walks CSS files matching `include` globs,
 * prefixes all class selectors with `cssPrefix`, writes prefixed output
 * to `outDir/`. Also generates outDir/index.css that @imports all outputs.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const configPath = path.join(root, "porting.config.json");

if (!fs.existsSync(configPath)) {
  console.error("porting.config.json not found. Create it at the project root.");
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const { cssPrefix = "my-plugin-", outDir = "port-output/css", include = [] } = config;

// Collect CSS files matching include patterns (simple glob expansion)
function matchesGlob(file, pattern) {
  // Convert glob to regex: ** → .*, * → [^/]*
  const re = new RegExp(
    "^" + pattern.replace(/\*\*/g, "@@").replace(/\*/g, "[^/]*").replace(/@@/g, ".*") + "$"
  );
  return re.test(file);
}

function walk(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, results);
    else if (entry.name.endsWith(".css")) results.push(full);
  }
  return results;
}

const allCss = walk(path.join(root, "src"));
const cssFiles = allCss.filter((f) => {
  const rel = path.relative(root, f).replace(/\\/g, "/");
  return include.some((pattern) => matchesGlob(rel, pattern));
});

if (cssFiles.length === 0) {
  console.log("No CSS files matched include patterns.");
  process.exit(0);
}

// PostCSS plugin: prefix all class selectors
const prefixPlugin = (prefix) => ({
  postcssPlugin: "postcss-prefix-classes",
  Rule(rule) {
    rule.selector = rule.selector.replace(/\.([a-zA-Z][\w-]*)/g, `.${prefix}$1`);
  },
});
prefixPlugin.postcss = true;

const outDirAbs = path.join(root, outDir);
fs.mkdirSync(outDirAbs, { recursive: true });

const outputFiles = [];

for (const cssFile of cssFiles) {
  const rel = path.relative(path.join(root, "src"), cssFile).replace(/\\/g, "/");
  const outFile = path.join(outDirAbs, rel);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });

  const source = fs.readFileSync(cssFile, "utf8");
  const result = await postcss([prefixPlugin(cssPrefix)]).process(source, {
    from: cssFile,
    to: outFile,
  });

  fs.writeFileSync(outFile, result.css);
  outputFiles.push(path.relative(outDirAbs, outFile).replace(/\\/g, "/"));
  console.log(`Prefixed: ${rel} → ${path.relative(root, outFile)}`);
}

// Generate index.css
const indexContent = outputFiles.map((f) => `@import "./${f}";`).join("\n") + "\n";
fs.writeFileSync(path.join(outDirAbs, "index.css"), indexContent);
console.log(`\nGenerated: ${outDir}/index.css (${outputFiles.length} files)`);
```

- [ ] **Step 4: Add `port-output/` to `.gitignore`**

Append to `.gitignore`:
```
port-output/
```

- [ ] **Step 5: Add `porting.config.json` to `sync-template.mjs` exclude list**

In `create-obsidian-arrow/scripts/sync-template.mjs`, the `EXCLUDE_REL` set already handles specific paths. Add `porting.config.json` to `EXCLUDE_TOP` or handle at the template level — since it's user-owned, do NOT sync it. Instead, the template ships a `porting.config.example.json` as a reference.

Rename the file: `porting.config.json` → `porting.config.example.json` (template reference only).

Add to the updater's "Left alone" message: `porting.config.json`.

- [ ] **Step 6: Add to `package.json`**

```json
"port:css": "node scripts/port-css.mjs"
```

- [ ] **Step 7: Test the pipeline**

```sh
# Create a test porting.config.json
echo '{"cssPrefix":"test-","include":["src/components/**/*.css"],"outDir":"port-output/css"}' > porting.config.json

pnpm port:css
```

Expected: `port-output/css/` contains prefixed versions of `EmptyState/EmptyState.css` (from Task 4). Class `.empty-state` becomes `.test-empty-state`. Verify manually.

```sh
cat port-output/css/EmptyState/EmptyState.css
# Should show .test-empty-state { ... } not .empty-state { ... }
```

- [ ] **Step 8: Clean up test config and output**

```sh
rm -f porting.config.json
rm -rf port-output/
```

- [ ] **Step 9: Update parity hash to cover CSS**

In `scripts/component-hash.mjs`, update the canonical form to hash `(component.ts + component.css)` as a unit when a co-located CSS file exists:

```js
// After reading the TS canonical form:
const cssPath = tsPath.replace(/\.ts$/, ".css");
const cssSource = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";
const cssCanonical = cssSource ? canonical(cssSource) : "";
const combined = tsCanonical + (cssCanonical ? "\n/* CSS */\n" + cssCanonical : "");
// Hash combined instead of tsCanonical
```

This change means existing hashes in `port-parity.json` need to be regenerated with `--update` after this task.

- [ ] **Step 10: Run full CI**

```sh
pnpm run ci
```
Expected: green.

- [ ] **Step 11: Update docs and skills**

Update `skills/obsidian-arrow-css/SKILL.md` to add a section on the PostCSS porting pipeline. Update `skills/obsidian-arrow-porting/SKILL.md` to mention the CSS parity hash change.

- [ ] **Step 12: Sync template and commit**

```sh
pnpm create:sync
git add -A
git commit -m "feat: PostCSS prefix pipeline (port:css) + CSS parity hashing in component-hash"
```

---

### Task 9: Directory structure docs + skills update

**Files:**
- Modify: `AGENTS.md`
- Modify: `README.md`
- Modify: `docs/workflow.md`
- Modify: `skills/obsidian-arrow-stories/SKILL.md`
- Modify: `skills/obsidian-arrow-sandbox/SKILL.md`
- Modify: `skills/obsidian-arrow-maintenance/SKILL.md`

This task has no code — update all documentation to reflect the new `src/views/`, `src/components/`, folder-when-needed, and import boundary rules.

- [ ] **Step 1: Update `AGENTS.md` Conventions section**

Replace the existing Conventions section with:

```markdown
## Conventions

- **Check `/reference/classes` first** — Obsidian has semantic classes for most patterns.
- **Use `oas-*` utilities second** (`src/utilities.css`) — flex, gap, padding, etc.
- **Custom CSS last** — co-locate as `ComponentName.css`, import it from `ComponentName.ts`.

### Directory structure

- `src/views/<ViewName>/` — full-pane components mounted from `ItemView.onOpen()`. Named `*View.ts` or `*Panel.ts`. May have CSS, state.ts, and view-specific sub-components.
- `src/components/<ComponentName>/` — reusable primitives. Folder when multiple files needed; flat `.ts` when single file.
- **View-specific components** (only used by one view) live inside that view's folder.
- **Promotion rule:** if a file inside `src/views/<View>/` is imported by 2+ views, move it to `src/components/`.
- **Import boundary:** nothing inside `src/views/<View>/` is imported from outside that folder. Enforced by `pnpm check:imports`.
- **Shared icons:** import from `src/components/icons.ts` — do not declare local ICON_MAP copies.

### Stories

- `stories/views/` — stories for views (`kind: "view"`)
- `stories/components/` — stories for primitives (`kind: "component"`)
- Mirror the `src/` structure. `kind` auto-detected from path; set explicitly to override.
- Scaffold: `pnpm create:view <Name>` / `pnpm create:component <Name>`
```

- [ ] **Step 2: Update `README.md` "Add a story" section**

Replace:

```markdown
Create `stories/MyThing.stories.ts` …
```

With:

```markdown
### Add a view

```sh
pnpm create:view ChatView
```
Creates `src/views/ChatView/` (ts + css + state.ts) and `stories/views/ChatView.stories.ts`.

### Add a component

```sh
pnpm create:component Composer         # primitive → src/components/Composer/
pnpm create:component ChatView/Widget  # view-specific → src/views/ChatView/Widget.ts
```

View stories use `kind: "view"` — full pane frame. Component stories use `kind: "component"` — centered canvas. Both auto-detected from the `stories/views/` vs `stories/components/` path.
```

- [ ] **Step 3: Update workflow.md and skills**

Update `docs/workflow.md` build loop to reference `pnpm create:view` and `pnpm create:component`. Update `skills/obsidian-arrow-stories/SKILL.md` to document `kind`, `decorator`, the new directory structure, and the scaffolding commands. Update `skills/obsidian-arrow-sandbox/SKILL.md` description and Build a component section.

- [ ] **Step 4: Run full CI**

```sh
pnpm run ci
```
Expected: green.

- [ ] **Step 5: Sync template and commit**

```sh
pnpm create:sync
git add -A
git commit -m "docs: update all docs and skills for component architecture v2"
```

---

---

### Task 10: Scoping class adoption lint

**Context:** Discovered in the pi-vault-mind refactor: `shared.css` defined ~40 rules scoped under `.vault-mind-composer-shell` as an ancestor selector, but neither composer root ever carried the class. The CSS was syntactically valid and the file was imported — so the orphaned CSS lint (Task 6) would NOT have caught it. The entire shared layer was silently inert for an extended period.

**Files:**
- Create: `scripts/check-scope-classes.mjs`
- Modify: `package.json` (add `check:scope` script, include in `check`)

**Interfaces:**
- Produces: `pnpm check:scope` exits 1 if any class used as an ancestor selector in CSS has zero occurrences in any `.ts` template file under `src/`

- [ ] **Step 1: Create `scripts/check-scope-classes.mjs`**

```js
#!/usr/bin/env node
/**
 * Checks that every class used as an ancestor selector in CSS
 * (e.g. ".my-shell .descendant" — the ".my-shell" part) also appears
 * in at least one Arrow template in src/.
 *
 * Catches "designed layer never wired up" bugs: CSS exists, is imported,
 * but the ancestor class is never applied to a component root.
 *
 * Exit 1 on violations (ancestor classes with zero template occurrences).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src");

function walk(dir, ext, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, ext, results);
    else if (entry.name.endsWith(ext)) results.push(full);
  }
  return results;
}

// Collect all ancestor selector classes from CSS files
// Pattern: .ancestor-class followed by whitespace and another selector
const ancestorRe = /\.([\w-]+)\s+[.#\[a-zA-Z]/g;
const cssFiles = walk(srcDir, ".css");
const ancestorClasses = new Map(); // class → [cssFile, ...]

for (const cssFile of cssFiles) {
  const content = fs.readFileSync(cssFile, "utf8");
  let m;
  ancestorRe.lastIndex = 0;
  while ((m = ancestorRe.exec(content)) !== null) {
    const cls = m[1];
    if (!ancestorClasses.has(cls)) ancestorClasses.set(cls, []);
    ancestorClasses.get(cls).push(path.relative(root, cssFile));
  }
}

if (ancestorClasses.size === 0) {
  console.log("check:scope — no ancestor selectors found ✓");
  process.exit(0);
}

// Check each ancestor class appears in at least one .ts template
const tsFiles = walk(srcDir, ".ts");
const tsContent = tsFiles.map((f) => fs.readFileSync(f, "utf8")).join("\n");

let violations = 0;
for (const [cls, cssFilePaths] of ancestorClasses) {
  // Check if the class string appears anywhere in templates
  // (as a class="..." value or in a reactive class expression)
  if (!tsContent.includes(cls)) {
    console.error(
      `VIOLATION: .${cls} used as ancestor selector in CSS but never applied in any template:`
    );
    for (const f of cssFilePaths) console.error(`  defined in: ${f}`);
    violations++;
  }
}

if (violations > 0) {
  console.error(
    `\ncheck:scope — ${violations} ancestor class(es) never applied in templates.` +
    `\nAdd the class to a component root or remove the CSS rules.`
  );
  process.exit(1);
}

console.log(`check:scope — all ${ancestorClasses.size} ancestor classes verified in templates ✓`);
```

- [ ] **Step 2: Add to `package.json`**

```json
"check:scope": "node scripts/check-scope-classes.mjs",
"check": "pnpm biome check . && pnpm typecheck && pnpm test && pnpm check:css && pnpm check:imports && pnpm check:scope"
```

- [ ] **Step 3: Verify on current codebase**

```sh
node scripts/check-scope-classes.mjs
```

Expected: clean (sandbox CSS uses `.oas-frame .descendant` scoping — verify these classes appear in `tools/sandbox/` templates; fix any that don't).

- [ ] **Step 4: Run full CI**

```sh
pnpm run ci
```

- [ ] **Step 5: Sync template and commit**

```sh
pnpm create:sync
git add -A
git commit -m "feat: check:scope — lint ancestor selector classes for template adoption"
```

---

### Task 11: Document review — update all skills and docs based on refactor findings

**Context:** A real-world refactor of pi-vault-mind's arrow-sandbox (see `pi-vault-mind/docs/plans/pi-vault-mind-refactor-plan.md` and `upstream-sandbox-tooling-notes.md`) exposed gaps in the scaffold's documentation that caused real pain. The root issues:

1. **Cold-load verification** — Vite's dev server keeps CSS modules registered across SPA navigation. Orphaned CSS and missing ancestor classes are invisible until the tab is genuinely closed and reopened. The refactor agent discovered this empirically — it must be in the docs.

2. **Story variant design** — A `"copied"` variant (clipboard-dependent, self-reverting after 1.5s) was built and dropped because it cannot reliably represent durable state. Async/external-API/timer-dependent state belongs in `notes`, not a variant.

3. **Component composition analysis missing from every skill.** The `CaretPopover` failure was not a timing problem (building before consumers were ready). It was a methodology problem: the agent designed a primitive from conceptual similarity without surveying what the actual implementations shared at the template level. When it finally did the survey, it found `Suggest` and `PickerTrigger` — the real shared shapes. The correct workflow — **survey all implementations first, let the primitive emerge from actual shared code, extract and migrate simultaneously** — must be prescribed in `AGENTS.md`, the patterns skill, and the stories skill. A "timing rule" (2+ consumers) treats the symptom; the composition analysis treats the cause.

**Files:**
- Modify: `AGENTS.md` (verification section)
- Modify: `docs/workflow.md` (verification step)
- Modify: `skills/obsidian-arrow-stories/SKILL.md` (variant design + primitive rules)
- Modify: `skills/arrow-js-obsidian-patterns/SKILL.md` (speculative primitive rule)
- Modify: `skills/obsidian-arrow-css/SKILL.md` (ancestor selector adoption)
- Modify: `skills/obsidian-arrow-sandbox/SKILL.md` (cold-load + computed-style)

- [ ] **Step 1: Update `AGENTS.md` — expand verification section**

Find the `## Verify before claiming done` section. Replace with:

```markdown
## Verify before claiming done

```sh
pnpm typecheck    # tsc --noEmit
pnpm test         # node:test
pnpm lint         # biome
pnpm check        # all of the above + CSS orphan + import boundary + scope checks
```

Then confirm the actual render:

1. **Cold-load required.** Close and reopen the browser tab — do not just navigate
   within the SPA. Vite's dev server keeps CSS module state across in-tab navigation,
   which masks orphaned CSS and missing ancestor classes until a genuine cold load.

2. **Check a computed style.** For each CSS change, assert at least one computed property
   (`display`, `flexDirection`, `padding`) in the browser console — element count and
   console-clean alone do not prove styles are applied:
   ```js
   getComputedStyle(document.querySelector('.my-class')).display // → "flex"
   ```

3. **Console clean.** No `[viewer]` warnings, no Arrow errors, no unhandled rejections.

Do not claim a component works on typecheck alone. Arrow's footguns and CSS adoption bugs
only surface at render time.
```

- [ ] **Step 2: Update `docs/workflow.md` — cold-load in the build loop**

Find the line "Always confirm the actual render in the browser". Replace the paragraph with:

```markdown
Always confirm the actual render in the browser — Arrow's footguns and CSS scoping bugs
surface only at render time. **Close and reopen the tab** before each verification step
(do not rely on Vite's hot-module cache, which keeps CSS registered across SPA
navigation). Assert at least one computed CSS property per component, not just "console
clean." See [`AGENTS.md`](../AGENTS.md) for the full verification checklist.
```

- [ ] **Step 3: Update `skills/obsidian-arrow-stories/SKILL.md` — variant design + composition analysis**

After the "Variants — when to add them" section, add:

```markdown
### When NOT to use a variant — use `notes` instead

Some states cannot be reliably captured as a static story variant:

- **Clipboard / external API dependent state** — `navigator.clipboard.writeText()` succeeds
  only in a secure, focused browser context. A `"copied"` variant will fail or hang in
  headless/automated contexts. Document the behavior in `notes` on the `default` variant.
- **Self-reverting state** — if a state automatically reverts after N ms (a toast, a
  "copied" checkmark, an animation), a static variant can never durably represent it.
  Use `notes` to document the timing behavior.
- **Permission-gated state** — camera, microphone, geolocation require runtime grants
  that story rendering cannot reliably trigger.

For all of the above: the `notes` field on another variant is the right surface.

### Before extracting a primitive — composition analysis

Before writing any primitive or deciding something belongs in `src/components/`, do a
survey of all existing implementations. Do not design from conceptual similarity.

**Required workflow:**

1. **Survey first.** Read every hand-rolled component in scope — all of them, not just
   the obvious candidates.

2. **Map shared shapes at the template level.** "These do similar things" is not enough.
   "These produce identical DOM structure and CSS class patterns" is the signal. List the
   actual repeated template fragments.

3. **Let the primitive emerge from the survey.** The shared code IS the interface.
   Design from what actually recurs in the code, not from a concept of what should recur.
   If you cannot point to two concrete identical fragments, there is no primitive yet.

4. **Extract and migrate simultaneously.** Extract from one consumer, migrate the second
   in the same session — before the session ends. A primitive without live consumers is
   dead code waiting to be deleted.

5. **Verify the result is smaller.** The primitive + consumers must be simpler than the
   hand-rolled originals combined. If the primitive has more parameters than the originals
   had lines of duplication, the abstraction is wrong — go back to the survey.
```

- [ ] **Step 4: Update `skills/arrow-js-obsidian-patterns/SKILL.md` — composition analysis**

After the "CSS scoping & specificity" section, add:

```markdown
## Component composition analysis

Before extracting any primitive, survey all existing implementations. The `CaretPopover`
failure pattern — designing from conceptual similarity without studying shared template
structure — produces primitives that don't fit real consumers and must be deleted.

**The correct sequence:**

1. Read every hand-rolled implementation in the area. All of them.
2. Find repeated DOM structures and CSS class patterns — not conceptual similarities.
3. Design the primitive from those actual shared fragments. If you can't point to two
   identical code fragments, there is no primitive yet.
4. Extract from one consumer, migrate the second immediately in the same session.
5. The primitive + consumers must be shorter than the originals. If not, the abstraction
   is wrong — return to the survey.

**What this replaces:** "only extract when 2+ consumers are ready." That's a symptom
fix. The real fix is doing the survey before designing anything.
```

- [ ] **Step 5: Update `skills/obsidian-arrow-css/SKILL.md` — ancestor selector adoption**

In the "4. Writing scoped custom CSS" section, add after the specificity example:

```markdown
### Verify ancestor classes are applied in templates

When CSS uses a class as an ancestor selector (`.my-shell .descendant { … }`), verify
that `.my-shell` is actually applied to a component root in at least one Arrow template.

A CSS file can be syntactically valid, imported with no errors, and still have zero effect
if the ancestor class is never mounted. This is **not caught by the orphaned-CSS lint**
(which only checks if the *file* has importers) — it requires either `pnpm check:scope`
(automated) or a manual grep:

```sh
grep -r "my-shell" src/ --include="*.ts"
```

If the grep returns nothing, the CSS layer is silently inert.
```

- [ ] **Step 6: Update `skills/obsidian-arrow-sandbox/SKILL.md` — verification**

Replace the "Verify before claiming done" section with the expanded version from Step 1 (same content, adapted to skill format).

- [ ] **Step 7: Run full CI**

```sh
pnpm run ci
```

- [ ] **Step 8: Sync template and commit**

```sh
pnpm create:sync
git add -A
git commit -m "docs: refactor findings — cold-load verification, variant design rules, primitive timing, scope class adoption"
```

---

## Self-Review

**Spec coverage check:**

| Spec requirement | Task |
|---|---|
| `src/views/` + `src/components/` structure documented | Task 9 |
| Folder-when-needed rule | Task 9 (docs) + Tasks 5-6 (scripts enforce it) |
| View shell primitives (EmptyState, LoadingState, icons.ts) | Task 4 |
| `kind` field on StoryDef + DiscoveredStory | Task 1 |
| `decorator` field on StoryDef + DiscoveredStory | Task 1 |
| Auto-detect kind from stories/ path | Task 1 |
| StoryPage split into View / Details / Canvas | Task 2 |
| `Page.canvas` field | Task 2 |
| Two-panel layout in client.ts | Task 3 |
| `.oas-component-canvas` CSS | Task 3 |
| Per-component CSS convention enforced by lint | Task 6 |
| Cross-view import boundary lint | Task 7 |
| Primitive promotion detector | Task 7 |
| `pnpm create:component` scaffolding | Task 5 |
| `pnpm create:view` scaffolding | Task 5 |
| PostCSS prefix pipeline | Task 8 |
| `porting.config.json` user-owned | Task 8 |
| Parity hash covers CSS | Task 8 |
| All docs/skills updated | Tasks 9 + 11 |
| Scoping class adoption lint | Task 10 |
| Cold-load verification documented | Task 11 |
| Story variant design rules (no async/timer variants) | Task 11 |
| Speculative primitive rule | Task 11 |
| Ancestor selector adoption guidance in obsidian-arrow-css | Task 11 |

**No placeholders found.** All code blocks are complete.

**Type consistency:** `Page.canvas` added in Task 2 and consumed in Task 3. `DiscoveredStory.kind` added in Task 1, consumed in Task 2. `StoryPageView`/`StoryPageDetails`/`StoryPageCanvas` exported from Task 2, imported in Task 2's router change. All consistent.
