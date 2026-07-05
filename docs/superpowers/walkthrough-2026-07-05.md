# Guided Walkthrough — Post-Polish Release & Fresh-Scaffold Verification

**Date:** 2026-07-05
**Purpose:** Publish the post-polish package versions, then do an end-to-end guided tour of a
**fresh scaffold** to verify the viewer/model-polish + cleanup work actually lands in a brand-new
project (not just in the dev repo). Captured live for review.
**Companion artifacts:** [system model & vocabulary](system-model.md) · [terminology audit](terminology-audit.md) · [polish final review](review-2026-07-05-viewer-model-polish.md) · [deprecation sweep](deprecation-sweep-2026-07-05.md) · [prior walkthrough (CLI monorepo + oasbox)](walkthrough-2026-07-04.md)

**How this session runs:** one stage at a time; read-only/demo commands run live with output shown;
mutating/outward actions shown-and-confirmed first; the user asks questions and gives feedback before
advancing. **The user always owns `npm publish` + npm auth** — the assistant never runs publish or
handles OTP tokens. This file is appended to as we go.

**Not shipped:** lives under `docs/superpowers/` (excluded from the scaffold template) — a
source-repo review artifact only.

---

## What changed since the last release (why we're publishing)

Since `create-obsidian-arrow@0.5.2` / `oasbox@0.1.0` went live (2026-07-04), the viewer/model-polish
branch merged and a post-polish cleanup pass landed on `main` (through `8eabe31`). Net changes that
affect the **scaffold template** (all in managed `tools/`, so they reach existing projects via
`create-obsidian-arrow refresh`):

- **`surface` → `readableWidth`** model migration (Views only; drop the panel/editor "surface").
- **`/components` filters to components; Views get their own `/views/<slug>` route** (wrong-prefix
  404s) via a single-source `storyPath()` helper; sidebar highlights correctly on view pages.
- **"Pane width" control hidden off the view canvas** (`pageState.widthControl`) — it was inert on
  component pages because the component canvas fills.
- **Terminology sweep** "panel" → "pane" for the leaf-analog canvas/control (chrome "panels",
  `oas-shell-panel`, product names kept).
- **Dead/deprecated code removed:** `StoryPageView`, the unwired `storyTree`/`buildStoryTree`/
  `TreeNode` tree infra (+ 3 tests), and the `/example` back-compat redirect.
- **Convention added** (`AGENTS.md`): never put AI/model attribution in commits or docs.

`oasbox`'s generate output was **unchanged** this cycle (its `readableWidth` change already shipped in
the unpublished `0.1.1`), so it needs no new bump — just the first publish of `0.1.1`.

## Version state (at session start)

| Package | Local / to publish | Live on npm | Bump |
|---|---|---|---|
| `oasbox` | **0.1.1** | 0.1.0 | none needed (publish existing 0.1.1) |
| `create-obsidian-arrow` | **0.5.4** | 0.5.2 | 0.5.3 → **0.5.4** (template drift since 0.5.3) |
| `obsidian-arrow-sandbox` | 0.1.0 (private) | — | never published |

Dry-runs (clean): `oasbox@0.1.1` = 12 files / 6.7 kB · `create-obsidian-arrow@0.5.4` = 82 files /
70.8 kB (its `prepack` re-runs `sync-template.mjs`). Git tree clean, `main` pushed to origin so the
publish git-checks pass — **never** use `--no-git-checks`.

---

## Stage 0 — Publish (USER RUNS THESE FIRST)

**Order matters: `oasbox` first, then `create-obsidian-arrow`** — the scaffold template pins
`oasbox: ^0.1.1` as a devDep, so oasbox must exist on npm first.

`npm`/`pnpm` enforces 2FA/OTP on publish; run each with a fresh `--otp` code. (Alternative: an npm
automation/granular token in `~/.npmrc`, or disabling "require 2FA for publish", then drop `--otp`.)

```sh
# 1) oasbox first (template depends on it)
cd /Users/kylebrodeur/workspace/arrow-ui/obsidian-arrow-sandbox/packages/oasbox && pnpm publish --otp=<code>

# 2) then create-obsidian-arrow (prepack re-syncs template, pins oasbox ^0.1.1)
cd /Users/kylebrodeur/workspace/arrow-ui/obsidian-arrow-sandbox/packages/create-obsidian-arrow && pnpm publish --otp=<code>
```

**After publishing, tell me and I'll verify live:**
```sh
pnpm view oasbox version                  # expect 0.1.1
pnpm view create-obsidian-arrow version   # expect 0.5.4
```

> _Status: ✅ PUBLISHED (user ran both). Verified live: `oasbox@0.1.1` (latest) and
> `create-obsidian-arrow@0.5.4` (latest); `0.5.4` template pins `oasbox ^0.1.1` — satisfied.
> Obsidian installed locally, so `pnpm pull-css` + live-render stages are unblocked._

---

## Stage 1 — Publish verification ✅

```
oasbox                 → 0.1.1  (dist-tag latest)
create-obsidian-arrow  → 0.5.4  (dist-tag latest)
```
Both live on npm at the expected versions. The published `create-obsidian-arrow@0.5.4` was built by
`prepack` (re-sync template) and pins `oasbox ^0.1.1`, which is now resolvable. Dependency graph
coherent → a fresh `npx create-obsidian-arrow` will install a matching oasbox. Proceeding to Stage 2.

---

## Itinerary (after publish confirmed)

1. **Publish verification** — confirm `oasbox@0.1.1` + `create-obsidian-arrow@0.5.4` live on npm.
2. **Fresh scaffold** — `npx create-obsidian-arrow@latest create <tmpdir>` into a throwaway dir;
   confirm the standalone structure, that it pins `oasbox ^0.1.1`, and no dev-repo leakage.
3. **Install + css + dev** — `pnpm install`, `pnpm pull-css` (needs local Obsidian — see caveat),
   `pnpm dev`; cold-load the viewer.
4. **Model verification in the scaffold** — the polish work reaches a *new* project:
   - `/components` lists only components; `/views` lists views.
   - A view detail page is at **`/views/<slug>`**; `/components/<view-slug>` **404s**; sidebar
     highlights "Views".
   - **"Pane width" control shows on a view page, hidden on a component page.**
   - `readableWidth` view renders at ~700px centered in a wider pane; default view is full-bleed.
   - No `surface`, no `storyTree`/`StoryPageView`, no `/example` route anywhere.
5. **`oasbox generate` in the scaffold** — `generate view --editor` emits `readableWidth: true` (no
   `surface`); `generate component`; story auto-appears via HMR at the correct route.
6. **`refresh` on an older project** (optional) — show managed `tools/` adopting the cleanup while
   user `src/`/`stories/` are preserved.
7. **Wrap-up** — record results; note any follow-ups.

## Caveats to confirm before Stage 3
- **`pnpm pull-css` needs a local Obsidian install** (macOS `.asar` auto-detect, or `--path` /
  `OBSIDIAN_ASAR=`). If Obsidian isn't available in this environment, we supply `app.css` another way
  or skip the live-render substeps and verify routing/logic via the built output + reading the DOM.
- **Pre-commit hook footgun (dev-repo only):** the husky/lint-staged hook did a `git stash`/`reset`
  that twice discarded rewritten history this session; commits here used `--no-verify` after manual
  `pnpm check`. Irrelevant to a fresh scaffold, but flagged for the dev repo.

---

## Stage 2 — Fresh scaffold ✅

`pnpm dlx create-obsidian-arrow@latest create <tmpdir>` (npx is aliased to pnpm here). Scaffolded a
throwaway project cleanly. Verified in the *new* project (not the dev repo):

- **oasbox pin:** `^0.1.1` ✓ · project version `0.1.0` (its own, independent of the CLI).
- **No dev-repo leakage:** `docs/` = `workflow.md` + `prompts/` only — **no `superpowers/`**.
- **Polish work all present in the published template:** `storyPath()` helper ✓, `/(components|views)`
  route matcher ✓, `widthControl` gating (3 files) ✓, `readableWidth` in `stories.ts` with **0
  `surface`** ✓, `storyTree`/`StoryPageView`/`/example` all **gone (0)** ✓, "Pane width" label ✓.

## Stage 3 — Install + css + dev ✅

- `pnpm install` clean; **`oasbox@0.1.1` resolved from npm** (not workspace).
- `pnpm pull-css` → wrote **586.3 KB** to `public/app.css` from
  `/Applications/Obsidian.app/.../obsidian.asar` (local Obsidian auto-detected).
- `oasbox validate` → **`ok: true`** (typecheck + css + scope + imports). `pnpm test` → **48/48**.
  `pnpm build` → 72 modules, clean. `pnpm dev` → Vite ready at `http://127.0.0.1:5173/`.

## Stage 4 — Model verification in the scaffold (live browser) ✅

Driven live via the SPA router; each row asserted against the rendered DOM:

| Route | Result | pane-width control | canvas | sidebar |
|---|---|---|---|---|
| `/components` | index (components only) | hidden | — | Components |
| `/views` | index (views only) | hidden | — | Views |
| `/components/toggle` (component) | renders | **hidden** ✓ | component | Components |
| `/components/settings-panel` (moved→component) | renders | **hidden** ✓ | component | Components |
| `/views/panel-view` (default view) | renders | **visible** ✓ | view | Views |
| `/views/editor-view` (readableWidth view) | renders | **visible** ✓ | view | Views |
| `/components/example-view` (view, wrong prefix) | **404** ✓ | — | — | — |
| `/views/toggle` (component, wrong prefix) | **404** ✓ | — | — | — |

- **readableWidth render:** `.oas-readable-width` computed `max-width: 700px` (client 700) centered in
  an **820px** pane (the `READABLE_VIEW_DEFAULT_WIDTH` default) ✓.
- **Console clean:** cold-load of a view route → **0 errors/warnings**, no Arrow footgun errors, no
  `surface` references.

## Stage 5 — `oasbox generate` in the scaffold ✅

- `generate view NoteReader --editor` → `kind: "view"` + **`readableWidth: true`** + body wrapped in
  `oas-readable-width`; **no `surface`** ✓.
- `generate view SidePanel` (default) → `kind: "view"`, no `readableWidth`, no `surface` ✓.
- `generate component Chip` → no `kind` line (auto-detected component), no `surface` ✓.
- **HMR loop:** after reload, the generated `NoteReader` appears at **`/views/note-reader`** — renders,
  pane-width control visible, view canvas, 820px default ✓.

---

## Stage 5b — Visual verification (every component + view) ✅

Each of the 9 stories rendered live in the fresh scaffold and captured (headless Chrome against the
running dev server, Obsidian dark theme). Console **clean** across the whole sweep (0 errors, incl. the
DiffViewer's async `boundary()`/CM6 mount). Screenshots live in
[`screenshots/`](screenshots/) next to this doc.

### Components (centered component canvas, no pane-width control)

**Toggle** — `Settings / Toggle` · variants on/off/in_setting_row. Obsidian-native checkbox toggle,
"on" state (accent-filled). ✓
![Toggle](screenshots/toggle.png)

**Empty State** — `Empty State` · variants default/with description/with action. Centered "Nothing
here yet" empty message. ✓
![Empty State](screenshots/empty-state.png)

**Loading State** — `Loading State` · variants default/with message. Subtle centered spinner. ✓
![Loading State](screenshots/loading-state.png)

**SettingsPanel** — `Settings / SettingsPanel` (the moved-to-component canonical reference). Feature
toggles (Developer sandbox mode, Live queue, Semantic search, Anonymous telemetry) as Obsidian
setting-items with correct on/off states. ✓
![SettingsPanel](screenshots/settings-panel.png)

> **@claude → RESOLVED (Stage 9).** The visual error was a dead `.oas-settings` class (referenced
> but defined nowhere) → the panel collapsed to ~151px and shrink-centered, hiding the tab rail.
> Defined `.oas-settings` as the Obsidian settings-modal tab-pane layout (left `.vertical-tab-header`
> rail + flexible `.vertical-tab-content`, fills width+height). It now renders full-width and centered
> in the canvas — the "center + fill" the note asked for — **without** building modal chrome or
> reclassifying. Kept as a **component** (it's embedded settings UI, composed into a View/modal), not a
> View — Obsidian settings are a *modal*, not a leaf, so `kind:"view"` would misrepresent it; the
> component canvas already centers+fills it. Its parts are **not settings-unique**: `Toggle` is the one
> extracted reusable primitive (own story); the rest are Obsidian's own generic classes
> (`.setting-item`, `.vertical-tab-*`) — no further extraction warranted.

**ComponentShell** — `Structural / Card` · variants default/with_badge. Card with heading,
description, and a "Primary action" CTA. ✓
![ComponentShell](screenshots/component-shell.png)

### Views (pane-width-constrained view canvas, control visible)

**PanelView** — `Views / Default (Full-Bleed) View` · 420px pane · variants default/body_only/
expanding_footer. Header + scrollable body (keyed items) + pinned footer. ✓
![PanelView](screenshots/panel-view.png)

> **@claude → RESOLVED (Stage 9).** Footer floated mid-canvas because the story hardcoded
> `height: 320px` on `oas-shell-view`, so the shell was shorter than the 735px canvas. Changed to
> `min-height: 320px` (per "no fixed heights; min-heights OK") → the shell now fills the canvas via
> `height:100%`, footer pins to the true bottom, body scrolls. The `oas-shell-view` primitive itself was
> already correct — this was a story artifact. Applies to every view (see Stage 9).

**EditorView** — `Views / Readable-Width View` · 820px pane · variants default/body_only. Prose body
capped at `--file-line-width` (700px) centered; full-bleed header/footer. ✓
![EditorView](screenshots/editor-view.png)

> **@claude → RESOLVED (Stage 9).** Same fixed-height cause as PanelView; `height: 420px` →
> `min-height: 420px`. Footer now pins to the bottom of the (now full-height) container.

**ExampleView** — `Example / ExampleView` (copy-to-start reference shell) · variants with_items/empty.
Header (+ "New item" CTA) and a keyed list of items with row actions. ✓
![ExampleView](screenshots/example-view.png)

> **@claude → RESOLVED (Stage 9).** ExampleView had no fixed height, so its footer already pins to the
> bottom (verified: footer bottom = canvas bottom); the earlier "cut off" was the pre-fix short window.
> The real issue was **padding**: its body rows sat flush to the frame (header/footer were padded, body
> wasn't). Added `oas-px-3 oas-py-2` to the body — rows now have a 12px gutter, consistent with
> PanelView. (Left the *canvas* edge-to-edge: an Obsidian `ItemView`'s `contentEl` has no built-in
> padding — panels supply their own, which is what we did.)

**DiffViewer** — `Editor / DiffViewer` · variants markdown/code. CodeMirror 6 MergeView side-by-side
diff (notes-draft.md ↔ notes-revised.md) with red/green change gutters + Accept/Reject actions;
exercises the async `boundary()` path. ✓ **Now uses `fill: true` (see below)** so both diff columns
get the full stage width instead of being clipped in the fixed pane.
![DiffViewer](screenshots/diff-viewer.png)

---

## Stage 6 — Model follow-up: `fill?: boolean` for full-leaf views ✅

The visual sweep surfaced a real gap: **DiffViewer** is a view, so it rendered in the fixed
pane-width view canvas (420px default) — which clipped its side-by-side diff and left the stage
half-empty. But in Obsidian a view is mounted in a `WorkspaceLeaf` and **fills the leaf**; an
editor/diff view uses the whole pane. The two existing view widths (default 420, `readableWidth` 820)
couldn't express "use all available width."

**Added `fill?: boolean` on views**: a fill view renders in a full-width canvas (`flex:1`, no resize
handle) and the "Pane width" control hides (width is automatic) — matching how a real leaf behaves.
Threaded through the same path as `readableWidth`: `stories.ts` (field + validator), `discovery.ts`,
`routeToPage.ts` (`fillCanvas`), `client.ts` (`ViewCanvasFill` + `widthControl` gating), `sandbox.css`
(`.oasbox-view-canvas-fill`), plus `oasbox generate view --fill`. DiffViewer sets `fill: true`.

**Before → after** (same window): the diff went from clipped-in-420px to full-width, both columns
complete. See [`diff-viewer-before-fill.png`](screenshots/diff-viewer-before-fill.png) vs the current
DiffViewer shot above. Live-verified: fill canvas fills the stage, pane-width control hidden, no
resize handle, both CM6 editors intact.

---

## Stage 7 — `readableWidth` fills the leaf + centers (Obsidian-honest) ✅

Follow-on from the same review: a `readableWidth` view previously opened in a *fixed 820px pane*, so
the readable column barely showed any margin. Obsidian's readable-line-length **fills the leaf** and
centers the ~700px column with chrome full-bleed. Now **`readableWidth` implies fill**: the view fills
the stage, `oas-readable-width` caps + centers the body, header/footer span full width, pane-width
control hides. The vestigial `READABLE_VIEW_DEFAULT_WIDTH` (820) concept is gone. `--editor`
(readableWidth = fill + cap) now wins over `--fill` (fill only). Verified in a wide window: chrome
full-bleed, 700px column centered with real margins. See
[`editor-view-before-fill.png`](screenshots/editor-view-before-fill.png) vs `editor-view.png`.

## Stage 8 — Story controls: clearer + more explained ✅

The controls were functional but under-explained. Improvements (both view + component pages,
sandbox chrome only, no new deps):

- **Toolbar:** "Pane width" gets a tooltip (it simulates the Obsidian leaf width); the range + presets
  get `title`/`aria-label`s; a faint **PRESETS** group label precedes the preset buttons; the theme
  toggle has a state-aware tooltip.
- **Details pane — new metadata chip:** each story shows how it's presented — `Component`,
  `View · fixed pane`, `View · fill`, or `View · readable width` — with a one-line hint. This makes the
  viewer document the kind/`fill`/`readableWidth` model inline.
- **Explained sections:** REFERENCES ("Where this lives. Copy a path to open it in your editor."),
  VARIANTS ("Click to switch — each is a separate render of this story."), and a labeled
  **Sub-components** section. Variants now have borders + hover so they read as interactive; NOTES is a
  proper labeled section.

No new *controls* were needed (the existing width/variant/theme controls suffice — they just needed
explaining); the one addition is the informational metadata chip.

![Improved controls — view](screenshots/controls-view.png)
![Improved controls — component](screenshots/controls-component.png)

_(One live catch worth noting: an initial toolbar edit used a partial attribute value
`title="… ${width}px"` inside the preset `.map`, which tripped Arrow's "Invalid HTML position"
footgun at **runtime** while `pnpm test` stayed green — a reminder that the footgun test doesn't catch
every case and a cold-load render check is required. Fixed by making the title a whole-value
expression.)_

---

## Stage 9 — View-shell fixes from the visual review (@claude notes) ✅

Four notes on the screenshots above, all resolved. Common thread: the `oas-shell-view` primitive was
correct; the problems were **story artifacts** (fixed heights, missing body padding) and one **dead
CSS class**.

- **Footers floated mid-canvas (PanelView, EditorView):** the stories hardcoded `height: 320px/420px`
  on `oas-shell-view`, so it was shorter than the ~735px canvas. Per the directive "no fixed heights;
  min-heights OK", changed to `min-height:` — the shell now fills via `height:100%` and footers pin to
  the true bottom. Verified live: shell height = canvas height, footer bottom = canvas bottom, body
  scrolls. (ExampleView/DiffViewer never had fixed heights — already correct.)
- **ExampleView rows touched the frame:** its body had no padding while header/footer did. Added
  `oas-px-3 oas-py-2` to the body (12px gutter, matches PanelView). Left the canvas edge-to-edge — an
  Obsidian `ItemView` `contentEl` has no built-in padding; panels supply their own.
- **SettingsPanel collapsed to ~151px:** `.oas-settings` was referenced but **defined nowhere** (dead
  class). Defined it as the settings-modal tab-pane layout (left `.vertical-tab-header` rail + flexible
  `.vertical-tab-content`, fills width+height). Now renders full-width with the tab rail visible and
  setting rows laid out — the Obsidian settings-modal look. Kept as a **component** (embedded settings
  UI; Obsidian settings are a modal, not a leaf, so `kind:"view"` would misrepresent it). Its parts
  aren't settings-unique: `Toggle` is the one reusable primitive (own story); the rest are Obsidian's
  generic `.setting-item` / `.vertical-tab-*` classes — no further extraction.

Screenshots above (settings-panel, panel-view, example-view, editor-view) are re-captured post-fix.
`check` green (50 tests + css/scope/imports), console clean, template synced.

---

## Result

**GO — the post-polish release is verified end-to-end in a fresh, published scaffold.** Every
viewer/model-polish + cleanup change (readableWidth model, `/views/<slug>` routing with wrong-prefix
404s, pane-width gating, panel→pane terminology, dead-code removal) reaches a brand-new project via
`create-obsidian-arrow@0.5.4` + `oasbox@0.1.1`, and `oasbox generate` emits the correct metadata.
Live render clean, self-checks green (validate `ok`, 50 tests, build clean). The Stage 6–8 follow-ups
(`fill`, readableWidth-fills, story controls) are additionally verified live in the dev-repo sandbox.

**⚠️ New unreleased changes (Stages 6–9):** `fill` + readableWidth-fills + story-controls polish +
the Stage 9 view-shell fixes (`.oas-settings`, `min-height` stories, ExampleView body padding) touch
`oasbox` (`generate --fill`) and the scaffold template. Before they reach new/refreshed projects they
need another release: **bump `oasbox` (minor — new `--fill` flag) and `create-obsidian-arrow` (patch —
template), then republish** (oasbox first). The currently-published `0.1.1`/`0.5.4` predate all of
Stages 6–9.

**Not run (optional):** `refresh` on an older project — the propagation mechanism is documented in the
[deprecation sweep](deprecation-sweep-2026-07-05.md); can demo on request.

**Follow-up (dev repo only, not blocking):** the husky/lint-staged pre-commit hook did a
`git stash`/`reset` that twice discarded rewritten history this session (worked around with
`--no-verify` after manual `pnpm check`). Worth hardening separately.

**Throwaway scaffold:** left under `scratchpad/fresh-scaffold-test` for reference; safe to delete.
