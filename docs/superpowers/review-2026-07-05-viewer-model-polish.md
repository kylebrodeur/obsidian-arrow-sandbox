# Final Whole-Branch Review — viewer/model-polish

**Date:** 2026-07-05
**Branch:** `polish/viewer-model` (7 commits) — now **merged to `main`** (fast-forward) with
version bumps on top (`0332dab`: oasbox 0.1.1 + create-obsidian-arrow 0.5.3 + template sync).
**Spec (source of truth):** [system-model.md](system-model.md) (LOCKED) + [terminology-audit.md](terminology-audit.md).
**Scope:** cross-cutting coherence, model fidelity, regression/gap check, merge go/no-go —
not line-by-line nitpicking. `pnpm -r check`/`-r build`, browser sweep, and per-task
verification were already green going in.

## Verdict: GO (merge already landed; this confirms it was sound)

- **Model fidelity: PASS.**
- **Coherence: PASS.**
- **Commit messages: CLEAN** — all 7 branch commits + the bump commit are free of
  `Co-Authored-By` / Claude / Anthropic bylines.

No Critical or Important findings. Three Minor items remain (below) — safe to defer.

## What was verified

### Model fidelity (PASS)
- **`surface` fully eradicated** from the runtime contract, generator, stories, tests, and
  the `create-obsidian-arrow` template mirror. Remaining hits are all intentional:
  - `packages/oasbox/test/generate.test.mjs:91` — negative assertion `assert.doesNotMatch(story, /surface/)`.
  - `docs/superpowers/` plans/audit/diagrams — the historical record of the migration (correct to keep).
  - the unrelated verb "surface at render time" in docs/skills.
- **`readableWidth` is the new contract:** `stories.ts` field + `validateStoryDef` (boolean-only),
  `discovery.ts` (`DiscoveredStory.readableWidth`, default `false`), `routeToPage.ts` branches on
  `story.readableWidth` with renamed consts `READABLE_VIEW_DEFAULT_WIDTH` / `VIEW_DEFAULT_WIDTH`;
  `layoutState` default is `VIEW_DEFAULT_WIDTH`. Positive + negative test coverage present.
- **Generator** emits `readableWidth: true` **only** for `--editor`, nothing otherwise, in both
  `generateView` and `generateStory` — matches the audit's sequencing step 2.
- **View/Component-by-nature honored:** `SettingsPanel` is now `kind: "component"`, story moved to
  `stories/components/SettingsPanel.stories.ts`, description reworded from "settings view" →
  "settings-style components" (resolves audit Theme 8). AGENTS.md drops the promotion rule and the
  `*Panel.ts`-as-View filename convention; `readableWidth` docs use the `MarkdownView` /
  `--file-line-width` grounding from the locked model.

### Coherence / regressions (PASS)
- No dangling `surface` consumer, no broken imports.
- `client.ts` still imports `layoutState`/`startResize` — both legitimately used by `ViewCanvas`,
  which correctly **stays pane-width-constrained** (`width:${layoutState.width}px`) with its resize
  handle. Only `ComponentCanvas` became `flex:1` and dropped its handle — exactly the spec.
- **`chromeState` is genuinely independent of `layoutState.width`:** own reactive object, own
  localStorage key (`oasbox-chrome-state`), own drag handlers + min/max clamps
  (`CHROME_MIN_WIDTH`/`CHROME_MAX_SIDEBAR`/`CHROME_MAX_FRAME`). The "Pane width" slider and the
  sidebar/frame resize can't interfere.
- Template mirror in sync (`readableWidth` in template `stories.ts`, `discovery.ts`,
  `EditorView.stories.ts`, AGENTS.md), per the audit's step-4 sequencing.

## Minor findings

### 1. Stale "panel" comments — ✅ FIXED (post-review)
The 3 comments the review flagged from the diff (`client.ts:43`, `layout.ts:4–5`, `StoryPage.ts:20`)
were already corrected in the merged tree. A whole-tree scan then found 5 remaining "panel" chrome
stragglers, now changed to "pane": `frame.ts` (doc comment + `aria-label="Toggle details pane"`),
`sandbox.css:103–104,281` (comments/section header), `stories.ts:26` (kind JSDoc). Propagated to the
template via `pnpm create:sync`. `pnpm -F obsidian-arrow-sandbox check` green (51 tests +
css/scope/imports). Remaining "panel" hits in the tree are semantically correct or in the docs record.

### Still open (defer to a future polish commit)

2. **Inert slider on component pages** — with `ComponentCanvas` at `flex:1`, the toolbar "Pane width"
   slider is a no-op on `kind: "component"` stories. This is the spec'd behavior ("component canvas
   fills"), just a mild UX oddity; consider hiding/disabling the slider for components later.
3. **Views still routed under `/components/<slug>`** — audit Theme 2's *"consider a unified
   `/stories/<slug>`"* was explicitly a "consider", not a required change. The 🔴 half (index
   filtering to `kind === "component"`) is done; the URL-scheme unification is still open.

Trivia (not tracked): PanelView retitled "Views / Default View" vs the audit's suggested
"Default (Full-Bleed) View" — full-bleed nature is still conveyed via the `readableWidth` docs.

## Suggested next-session scope
- Item 1 (comment sweep) done. Two Minor items remain: slider-hide-for-components (item 2) and the
  optional `/views/<slug>` route unification (item 3) — both need a design call, not a mechanical fix.
- If the route scheme changes, update `ViewsIndex` links and `routeToPage` matching together.
