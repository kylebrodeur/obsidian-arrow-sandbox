# Deprecation & Dead-Code Sweep — 2026-07-05

Companion to [review-2026-07-05-viewer-model-polish.md](review-2026-07-05-viewer-model-polish.md).
Triggered by: "review what's deprecated and possibly kill it all off + migration plan (only one
project uses the sandbox right now)."

Scope: shipping source only — `packages/sandbox/{src,tools}`, `packages/oasbox/src`,
`packages/create-obsidian-arrow` CLI (not the auto-generated `template/` mirror, not tests, not
`node_modules`). Method: grep every `export` against its import sites + a marker sweep
(`@deprecated`/legacy/back-compat/TODO-remove), cross-checked by a fan-out subagent.

## Removed (this pass)

### `@deprecated StoryPageView` — DELETED
`tools/viewer/StoryPage.ts`. Superseded by `StoryPageDetails` + `StoryPageCanvas` (the router's
`viewCanvas` flag path); 0 usages. No dead CSS resulted (its `oasbox-view-variant-bar` /
`oasbox-story-view` classes were inline-only, defined in no stylesheet).

### `storyTree` / `buildStoryTree` / `TreeNode` — DELETED
`tools/viewer/discovery.ts` (`export const storyTree = buildStoryTree(stories)`) and
`tools/viewer/derive.ts` (`buildStoryTree`, `TreeNode`), plus 3 tests in
`test/viewer-derive.test.mjs`. This was infrastructure for a **nested/drill-in sidebar tree that was
never wired** — the shipped sidebar is a flat two-group nav (Components / Views), and story drill-in
is handled entirely by inline `story.children` links in `StoryPageDetails` (which also handle the
"missing story" case that `buildStoryTree.unknownChildren` was going to report). `storyTree` had zero
consumers; `buildStoryTree` existed only to feed it (+ its own tests). Tested-but-unwired code is
exactly the cruft to drop. Test count 51 → 48. `story.children` (the field) and its inline rendering
are unaffected and stay.

## Kept intentionally (flagged but NOT dead)

- **`/example` → `/components/settings-panel` redirect** (`routeToPage.ts`). A back-compat shim from
  the removed examples-registry era (git `9580633`). Cheap insurance for old bookmarks; near-zero
  cost. **Optional future removal** — see migration plan below. Left in place for now.
- **`ICON_MAP` export** (`src/components/icons.ts`). Grep says it's imported nowhere (only `icon()`
  uses it internally), so it reads as an unused export — but `AGENTS.md` explicitly documents it as
  the shared icon surface ("import from `src/components/icons.ts` — do not declare local ICON_MAP
  copies"). The export is intentional public API; kept.
- All other exports verified used; no orphaned modules; no commented-out blocks; no TODO-remove
  markers in shipping code. (The one "legacy" grep hit is a `create-obsidian-arrow` test asserting the
  old `update` command stays *rejected* — a guardrail, not dead code.)

## Migration plan (downstream projects)

**Coupling reality:** the only sibling project, `../chat-composer`, is a standalone Arrow **SSR** app
(its own `entry-server.ts` / `page.ts` router, `@arrow-js/ssr`) — it does **not** use `oasbox`,
`create-obsidian-arrow`, or the sandbox viewer tooling. It is unaffected by any change here.

**Propagation mechanism (built in, no manual migration):** everything removed lives under `tools/`
(and one `test/` file), which `create-obsidian-arrow` treats as **managed** — `refresh` overwrites
`tools/`, `test/`, `src/main.ts`, `src/utilities.css`, AGENTS/CLAUDE/biome from the template while
**preserving** user code (`src/components/`, `src/views/`, `stories/`, `public/`, `index.html`). So a
scaffolded project picks up these removals cleanly on its next `create-obsidian-arrow refresh` — no
hand-editing, because it never owned `tools/` in the first place.

**Steps to ship:**
1. (done) Source edited in `packages/sandbox`; `pnpm create:sync` regenerated `template/`.
2. (done) `pnpm -F obsidian-arrow-sandbox check` (48 tests + css/scope/imports) and `pnpm -r build`
   green.
3. Bump `create-obsidian-arrow` (patch — managed-file cleanup, no API change) and republish.
   `oasbox` needs no bump (its `generate` output is unchanged).
4. Downstream projects run `create-obsidian-arrow refresh` to adopt.

**If `/example` is removed later:** same path — it's a managed `tools/router/routeToPage.ts` line, so
`refresh` propagates it. Only externally-shared `/example` URLs would 404; grep found none in-repo.
