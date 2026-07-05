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

### 2. Inert slider on component pages — ✅ FIXED (post-review)
The toolbar width controls (label + range + readout + presets) are now gated on
`pageState.widthControl`, set true by the client router only when the page uses the width-driven
view canvas (`page.viewCanvas === true`). On component stories and non-story pages (index/reference)
the "Pane width" block is hidden rather than left inert; the theme toggle stays. `toolbar.ts` /
`client.ts` / `layout.ts` (`pageState` gained `widthControl`).

### 3. View detail pages route under `/views/<slug>` — ✅ FIXED (post-review)
Story detail now resolves by kind: component stories under `/components/<slug>`, view stories under
`/views/<slug>`. A slug requested under the wrong prefix 404s, so every story has exactly one
canonical URL. New `storyPath(story)` helper in `discovery.ts` is the single source of truth; used by
`ViewsIndex`, `ComponentsIndex`, `StoryPage` (variant + child links, child uses the *child's* kind),
and the router's sidebar-active path. Sidebar now highlights "Views" on view detail pages (path
prefix). `docs/workflow.md` example URL updated (`/views/chat-view`).

**Also killed:** the dead `@deprecated StoryPageView` export in `StoryPage.ts` (0 usages) — removed
rather than carried; no dead CSS resulted (its classes were inline-only).

All three minors: `pnpm create:sync` + `pnpm -F obsidian-arrow-sandbox check` green (51 tests +
css/scope/imports).

Trivia (not tracked): PanelView retitled "Views / Default View" vs the audit's suggested
"Default (Full-Bleed) View" — full-bleed nature is still conveyed via the `readableWidth` docs.

## Status
All review/walkthrough Minor items (1–3) resolved. No open items remain from this review.
