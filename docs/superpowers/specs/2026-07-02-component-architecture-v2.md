# Component Architecture v2 Design Spec

**Date:** 2026-07-02
**Scope:** obsidian-arrow-sandbox scaffold + viewer

---

## 1. Goals

1. Prescribe a clear, enforced directory structure that distinguishes views from components.
2. Introduce view shell primitives so common view chrome (empty state, loading) isn't reimplemented per project.
3. Extend the story system with `kind` and `decorator` fields to drive a split viewer layout.
4. Split the story viewer into a details panel and a component canvas for `kind: "component"` stories; keep the full-pane frame for `kind: "view"`.
5. Establish per-component CSS as the convention and provide a lint script to catch orphaned CSS files.
6. Provide scaffolding scripts (`create:component`, `create:view`) that enforce structure at generation time.
7. Enforce view-boundary import rules with a lint script that flags cross-view imports and over-used view-folder components.
8. Provide a PostCSS prefix pipeline that runs at port time to add the project namespace to component CSS classes.

---

## 2. Directory Structure

### Component composition analysis — required before any primitive design

Before writing a primitive or deciding where a component lives, do a **survey of all existing implementations** in the area. Do not design primitives from conceptual similarity — design them from actual shared code.

**The workflow:**

1. **Survey first.** Read every hand-rolled component in the area (and adjacent areas). Do not skip any.

2. **Map shared shapes at the template level.** The question is not "do these do similar things?" It is "do these produce identical DOM structure, CSS class patterns, and prop interfaces?" List the actual template fragments that repeat.

3. **Let the primitive emerge from the survey.** The shared code IS the primitive interface. Design it from what actually recurs, not from a concept of what should recur. If you cannot point to two concrete identical fragments, there is no primitive yet.

4. **Extract and migrate simultaneously.** Extract the primitive from one consumer, then migrate the second consumer in the same session — before the session ends. A primitive without live consumers is dead code waiting to be deleted.

5. **Verify the result is smaller.** The resulting primitive + its consumers must be simpler and shorter than the hand-rolled originals combined. If the primitive has more parameters than the originals had lines of duplication, the abstraction is wrong.

6. **View-folder components:** apply the same analysis within a view. If a fragment recurs inside one view's files, extract it as a flat component in the view folder. If it recurs across views, it belongs in `src/components/`.

**What this prevents:** the `CaretPopover` failure pattern — a primitive designed from conceptual similarity ("these all position near a caret") before studying what the actual implementations (`ContextSuggest`, `SlashSuggest`, `AutocompletePopover`) share at the DOM level. When the agent eventually surveyed those implementations, it found `Suggest` and `PickerTrigger` — the actual shared shapes. `CaretPopover` was deleted; `Suggest` and `PickerTrigger` shipped.

### Structural rules

- `src/views/` — full-pane components mounted from `ItemView.onOpen()`. Named `*View.ts` or `*Panel.ts`.
- `src/components/` — reusable primitives. Importable by any view or component.
- **Folder when needed:** a component gets its own directory only when it has more than one file (CSS, `types.ts`, `state.ts`). A single `.ts` with no companions stays flat.
- **View-specific components:** a component exclusively used by one view lives inside that view's folder. Nothing outside the view folder imports it.
- **Promotion rule:** if a view-folder component is imported by two or more view folders, it must be moved to `src/components/`.
- `stories/` mirrors `src/views/` and `src/components/` exactly.

### Canonical tree

```
src/
  views/
    ChatView/
      ChatView.ts       ← view (kind: "view" in story)
      ChatView.css      ← layout, pane chrome, view-unique styles
      state.ts          ← reactive state owned by this view
      ChatComposer.ts   ← thin wrapper, exclusively ChatView's

    QueueView/
      QueueView.ts
      QueueView.css
      state.ts

    SettingsPanel/
      SettingsPanel.ts
      SettingsPanel.css

  components/
    Composer/           ← primitive (used by Chat AND Search — promoted)
      Composer.ts
      Composer.css
      types.ts

    EmptyState/         ← view shell primitive
      EmptyState.ts
      EmptyState.css

    LoadingState.ts     ← flat, no CSS needed

    icons.ts            ← flat shared icon map + helper

    DiffViewer/
      DiffViewer.ts
      DiffViewer.css

stories/
  views/
    ChatView.stories.ts       (kind: "view")
    QueueView.stories.ts      (kind: "view")
    SettingsPanel.stories.ts  (kind: "view")

  components/
    Composer.stories.ts       (kind: "component")
    EmptyState.stories.ts     (kind: "component")
    DiffViewer.stories.ts     (kind: "component")
```

### Key decisions

- `src/views/ChatView/ChatComposer.ts` imports `../../components/Composer/Composer` — the primitive. It adds only chat-specific props and wiring. It has no CSS of its own.
- `EmptyState` is a **primitive**, not a view-specific component, because any view can use it.
- `LoadingState` is a flat file — one small function, no CSS.
- The `shared/` folder does not exist. Everything in `src/components/` is by definition shared.

---

## 3. View Shell Primitives

### `EmptyState`

```ts
// src/components/EmptyState/EmptyState.ts
export interface EmptyStateOptions {
  icon?: string;           // key from icons.ts
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState(options: EmptyStateOptions): ArrowExpression
```

Uses Obsidian's `.setting-item` pattern + `oas-*` utilities. No project-specific classes.

### `LoadingState`

```ts
// src/components/LoadingState.ts
export function LoadingState(message?: string): ArrowExpression
```

Renders a spinner (from `icons.ts`) with optional message. Flat file, Obsidian tokens only.

### `icons.ts`

```ts
// src/components/icons.ts
export const ICON_MAP: Record<string, string> = {
  "check": "✓",
  "x": "✕",
  "chevron-right": "›",
  "loader": "◌",
  "search": "⌕",
  // … starter set
};

export function icon(name: string): string {
  return ICON_MAP[name] ?? "•";
}
```

One canonical map. Component areas import from here instead of declaring their own.

---

## 4. Story System: `kind` and `decorator`

### `StoryDef` additions

```ts
export interface StoryDef {
  title?: string;
  description?: string;
  status?: "live" | "draft";

  /** "view" renders in the full Obsidian pane frame.
   *  "component" renders centered in the canvas to the right of the details panel.
   *  Defaults to "component". Auto-detected from stories/ path:
   *    stories/views/** → "view" if omitted
   *    stories/components/** → "component" if omitted */
  kind?: "view" | "component";

  /** Wraps the rendered variant output — use for ancestor class context.
   *  Example: (content) => html`<div class="my-shell">${content}</div>` */
  decorator?: (content: ArrowExpression) => ArrowExpression;

  variants: Record<string, VariantInput>;
  children?: string[];
  componentPath?: string;
}
```

### `DiscoveredStory` additions

```ts
export interface DiscoveredStory {
  // … existing fields …
  kind: "view" | "component";
  decorator?: (content: ArrowExpression) => ArrowExpression;
}
```

### Auto-detection from path

In `discovery.ts`, if `kind` is not set in the def, derive it from `storiesPath`:
```ts
const autoKind = meta.storiesPath.startsWith("stories/views/") ? "view" : "component";
const kind = def.kind ?? autoKind;
```

---

## 5. Viewer: Two-Panel Layout

### Current layout

```
.oas-stage
  nav.oas-sidebar         ← story list
  .oas-frame              ← Obsidian pane (full story: details + canvas together)
    .view-header
    .oas-view-content     ← title, variants, notes, paths, rendered component
```

### New layout — `kind: "view"`

Unchanged. The frame contains the full story page: details at top, rendered view filling the pane below. The width slider still controls panel width.

### New layout — `kind: "component"`

```
.oas-stage
  nav.oas-sidebar         ← story list (unchanged)
  .oas-frame              ← DETAILS PANEL only (narrow, fixed ~300px)
    .view-header          ← title, status badge, theme toggle
    .oas-view-content     ← variant tabs, notes, file paths, children links
                             NO rendered component here
  .oas-story-canvas       ← NEW: fills remaining stage width
    [rendered component centered vertically + horizontally]
```

### `Page` interface change

```ts
export interface Page {
  status: number;
  title: string;
  view: ArrowExpression;       // pane content (details panel for component, full story for view)
  sidebar?: ArrowExpression;   // story list nav
  canvas?: ArrowExpression;    // component render area (component kind only)
}
```

### `StoryPage.ts` refactor

Split into three exports:

```ts
/** Full story page for kind: "view" — unchanged current behavior */
export function StoryPageView(story: DiscoveredStory, variantName: string): ArrowExpression

/** Details panel only — variant tabs, notes, paths, children — no canvas */
export function StoryPageDetails(story: DiscoveredStory, variantName: string): ArrowExpression

/** Rendered component wrapped in decorator if present */
export function StoryPageCanvas(story: DiscoveredStory, variantName: string): ArrowExpression
```

`routeToPage.ts` for a component story:
```ts
return {
  status: ...,
  title: ...,
  view: StoryPageDetails(story, variantName),
  sidebar: ViewerSidebar(pathname),
  canvas: StoryPageCanvas(story, variantName),
};
```

### `client.ts` render change

```ts
const content = page.sidebar
  ? page.canvas
    ? html`${page.sidebar}${Frame(page.title, page.view)}${StoryCanvas(page.canvas)}`
    : html`${page.sidebar}${Frame(page.title, page.view)}`
  : Frame(page.title, page.view);
```

`StoryCanvas` is a new sandbox component that provides the centered canvas area.

---

## 6. Per-Component CSS Convention

### Rule

Every component that needs CSS creates a co-located `.css` file and imports it at the top of its `.ts` file:

```ts
// Composer.ts
import "./Composer.css";
```

A `.css` file with no importer in the same folder is **dead CSS** — detectable by static analysis.

No monolithic `area.css` files. Each component owns its own stylesheet.

### Scoping in the sandbox

In the sandbox, classes use a readable unprefixed form scoped to the component:

```css
/* Composer.css */
.composer { display: flex; flex-direction: column; }
.composer-footer { display: flex; gap: var(--size-4-2); }
```

The PostCSS pipeline (§8) adds the project prefix at port time.

---

## 7. Scaffolding Scripts

### `pnpm create:component <path>`

```sh
pnpm create:component Composer                    # → src/components/Composer/
pnpm create:component ChatView/ChatComposer       # → src/views/ChatView/ChatComposer.ts (flat, no CSS)
pnpm create:component ChatView/EmptyState --css   # → src/views/ChatView/EmptyState/ with CSS
```

Creates:
- Component `.ts` stub with Arrow `component()` export
- `.css` file if path resolves to a folder (has area/name structure or --css flag)
- Corresponding `stories/` stub at the mirrored path with `kind` inferred

### `pnpm create:view <ViewName>`

```sh
pnpm create:view ChatView
```

Creates:
- `src/views/ChatView/ChatView.ts` — Arrow component stub, `kind: "view"`
- `src/views/ChatView/ChatView.css` — empty
- `src/views/ChatView/state.ts` — `export const state = reactive({})` stub
- `stories/views/ChatView.stories.ts` — stub with `kind: "view"`

---

## 8. Enforcement Lint Scripts

### `scripts/check-orphaned-css.mjs`

Scans all `.css` files under `src/`. For each, checks if any `.ts` file imports it. Reports files with zero importers. Exits non-zero when violations found.

Add to CI as a warning (non-blocking initially):
```json
"check:css": "node scripts/check-orphaned-css.mjs"
```

### `scripts/check-view-imports.mjs`

Two checks:

1. **Cross-view boundary:** A file inside `src/views/<ViewName>/` must not be imported by any file outside `src/views/<ViewName>/`. Exits non-zero on violation.

2. **Primitive promotion detector:** A file inside any `src/views/<ViewName>/` that is imported by 2+ different view directories is flagged with a suggestion to promote to `src/components/`.

```json
"check:imports": "node scripts/check-view-imports.mjs"
```

Both scripts are added to `pnpm check` (local pre-flight).

---

## 9. PostCSS Prefix Pipeline

### Purpose

In the sandbox, component CSS uses unprefixed class names (`.composer`, `.tool-card`). At port time, PostCSS adds the project-specific namespace prefix so the plugin output has scoped, non-colliding class names.

### Configuration

`porting.config.json` at the project root (user-owned, not managed by update):

```json
{
  "cssPrefix": "vault-mind-",
  "viewSubScope": true
}
```

- `cssPrefix`: prepended to every class name in component CSS
- `viewSubScope`: if true, view-kind components also get an ancestor class wrapper in their CSS output (`.vault-mind-chat .vault-mind-composer` instead of just `.vault-mind-composer`)

### Script

`scripts/port-css.mjs` — invoked via `pnpm port:css`:

1. Reads `porting.config.json`
2. Walks all `.css` files under `src/components/` and `src/views/`
3. For each, applies the PostCSS prefix transform
4. Outputs to `port-output/css/<component-name>.css`
5. Generates an index `port-output/css/index.css` that imports all outputs

Does not modify source files. Source stays readable and unprefixed.

### Parity lock update

The `component-hash.mjs` parity check is extended to hash `(component.ts, component.css)` as a unit. The canonical form strips imports from both files, normalises whitespace, and SHA-256s the concatenation. This ensures CSS drift (someone editing the plugin's `.css` directly) is caught alongside TS drift.

---

## 10. Findings from pi-vault-mind refactor (added post-spec)

A real-world refactor of `pi-vault-mind/packages/arrow-sandbox` (see
`pi-vault-mind/docs/plans/pi-vault-mind-refactor-plan.md`) validated several
design decisions and exposed three gaps not covered by the original spec.

### Validated

- Per-component CSS split exposed 350 lines of dead CSS that had no markup — our
  orphaned CSS lint script catches this mechanically.
- Icon map consolidation (`shared/icons.ts`) removed 3 duplicate per-area copies.
- The `decorator` field was needed for every story requiring ancestor class context.
- Cold-load verification (close/reopen tab) was required to find orphaned CSS bugs
  — Vite's SPA navigation preserves CSS module state and masks these.

### Gap 1: Scoping class adoption lint

The `.vault-mind-composer-shell` ancestor selector was defined in `shared.css` and
the file was imported — but the class was never applied to any component root.
The orphaned CSS lint would NOT have caught this. A `scripts/check-scope-classes.mjs`
lint extracts ancestor selector classes from CSS and verifies each appears in at
least one `.ts` template. Added as Task 10.

### Gap 2: Speculative primitive rule

`CaretPopover` was built before any consumer was ready to adopt it, became dead code,
and required reversal. Rule added to AGENTS.md and `arrow-js-obsidian-patterns` skill:
**only extract a primitive when 2+ consumers are immediately ready to adopt it.**
Speculative primitives built for future use become dead code.

### Gap 3: Story variant design rules

A `"copied"` variant (clipboard-dependent, self-reverting state) was built and had to
be dropped because it could never reliably render. Rule added to `obsidian-arrow-stories`
skill: **async/external-API/timer-dependent state → document in `notes`, not a variant.**

### Skills audit (pi-vault-mind refactor had all 7 skills available)

| Skill | Effectiveness | Gap found |
|-------|--------------|-----------|
| `arrow-js-obsidian-templates` | Helped — footguns avoided | None |
| `arrow-js-obsidian-patterns` | Helped — CSS scoping bug found | Missing: speculative primitive rule; ancestor class adoption check |
| `obsidian-arrow-stories` | Should have helped variant design | Missing: async/timer variant rule; primitive extraction timing |
| `obsidian-arrow-css` | Should have helped CSS scoping | Missing: ancestor selector adoption verification |
| `obsidian-arrow-sandbox` | Partial — verification incomplete | Missing: cold-load requirement; computed-style assertion guidance |
| `obsidian-arrow-porting` | Helpful for parity awareness | None found |
| `obsidian-arrow-maintenance` | Not applicable in this context | — |

All gaps addressed in Task 11 (document review + skills updates).

---

## 11. Decision Record

| Decision | Rationale |
|---|---|
| `src/views/` + `src/components/` top-level split | Unambiguous — no naming convention needed to tell them apart |
| Folder-when-needed rule | Avoids empty folders; promotion path is clear |
| `kind` auto-detected from `stories/views/` path | Correct default without requiring explicit annotation in every file |
| `decorator` as a function on the story def | Keeps decorator logic co-located with the story, not in a separate config |
| Canvas rendered outside the Frame for component kind | Component previews don't need pane chrome; the whitespace to the right is used |
| Per-component CSS import (not global import) | Dead CSS becomes mechanically detectable |
| PostCSS prefix at port time, not sandbox time | Sandbox stays readable; port output is clean for the plugin |
| `porting.config.json` user-owned | Project-specific prefix; not suitable to manage via update command |
| Parity lock covers (ts + css) as unit | CSS drift is as dangerous as TS drift — both must be caught |
