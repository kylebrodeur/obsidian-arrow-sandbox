# Viewer / Model Polish — Implementation Plan (subagent-driven)

> Execute with superpowers:subagent-driven-development. Fresh subagent per task; parallel where file-sets are disjoint; controller commits parallel batches.

**Goal:** Implement the LOCKED model + terminology alignment: `surface`→`readableWidth`, `/components` filter, component-canvas fill, drop the promotion rule, View/ItemView/primitive-composed language, UI labels, a comprehensive class reference, and the resizable-chrome enhancement — then `create:sync` → bump → (user) republish.

**Spec (do NOT duplicate here):** [system-model.md](../system-model.md) (locked model) + [terminology-audit.md](../terminology-audit.md) (exact file:line edits, severity, **sequencing**). Every task cites the audit theme it implements.

**Tech:** pnpm workspace; `packages/{sandbox,oasbox,create-obsidian-arrow}`; Arrow.js; biome; node:test.

## Global constraints
- Commits: plain messages, **NO AI/Co-Authored-By byline**. Never `--no-git-checks`. User owns `npm publish`.
- Green gates: `pnpm -F <pkg> check` per package; `pnpm -r check` + `-r build` before republish.
- Token efficiency: each brief cites exact audit file:line (transcription, not re-derivation); artifacts handed as files; parallel writers **don't commit** (controller commits the batch); no re-listing the audit.
- Arrow footguns apply to any generated/edited templates.

## Execution matrix — phases · parallelism · model
```mermaid
flowchart TB
  P0["Phase 0 · verify Obsidian API terms (WebFetch)"] --> A
  A["Phase A · runtime contract: surface→readableWidth (SERIAL spine)"] --> B & Cb & Cw & D
  E["Phase E · class reference (independent)"]
  F["Phase F · chrome resize (independent)"]
  B["Phase B · oasbox generator"] --> H
  Cb["Phase C-b · viewer behavior (filter/route/canvas/SettingsPanel)"] --> H
  Cw["Phase C-w · UI labels/comments/titles"] --> H
  D["Phase D · docs + skills wording (fan-out)"] --> H
  E --> H
  F --> H
  H["Phase H · integrate · create:sync · verify · (user) republish"]
```

| Phase | Task | Parallel? | Model | Why |
|---|---|---|---|---|
| 0 | Verify Obsidian terms vs official API docs | — | **haiku** + WebFetch | lookup + confirm; cheap |
| A | Runtime contract (`stories.ts` type+validator, `discovery`, `routeToPage`, `layout` idents, EditorView story, viewer tests) | ❌ serial spine | **sonnet** | multi-file type-flow + tests |
| B | oasbox `generate` stops emitting `surface` (→ `readableWidth`), option desc, tests | ✅ after A | **haiku** | exact code given; transcription |
| C-b | `/components` filter + View routing + component-canvas fill + SettingsPanel smell | ✅ after A (own file-set) | **sonnet** | shared viewer files, judgment |
| C-w | UI labels/comments/story titles ("Panel width"→"Pane width", etc.) | ✅ after A (disjoint from C-b) | **haiku** | mechanical, exact file:line |
| D | Docs+skills wording (README/AGENTS ‖ workflow/prompts ‖ skills ‖ oasbox README) | ✅ 4 concurrent writers | **haiku** (skills: **sonnet**) | disjoint files; wording |
| E | Comprehensive class reference + Obsidian-docs links (`ClassesPage`) | ✅ independent | **sonnet** | new feature + data |
| F | Resizable/collapsible sandbox chrome panels | ✅ independent | **sonnet** | new UI + state |
| H | create:sync · `-r check`/build · browser verify · final review · user republish | ❌ serial | **opus** (final review) + controller (browser) | risk/judgment |

**Orchestration:** P0 → A (serial). Then dispatch B, C-b, C-w, D×4, E, F as the file-sets allow — group by disjoint files; parallel writers report files (no commit), controller runs the package `check` and commits each batch. Reviews scaled to diff (haiku/sonnet); final whole-branch review on opus. Then H.

## Phase tasks (concise — exact edits in the audit)

### Phase 0 — verify terms (haiku)
WebFetch the Obsidian API docs; confirm/correct: `WorkspaceLeaf`, `View`, `ItemView` (`onOpen`/`contentEl`), `MarkdownView` source/reading modes, "readable line length" (`--file-line-width`, `.is-readable-line-width`). Output a short confirmed-terms note (file) → language tasks cite it. If a term differs, flag before A.

### Phase A — runtime contract (sonnet)  [audit Theme 1 · runtime contract]
Rename `surface?: "panel"|"editor"` → `readableWidth?: boolean` across `stories.ts` (field + `validateStoryDef` + JSDoc), `discovery.ts`; `routeToPage.ts:107` branch → `story.readableWidth`; `layout.ts:14–15` idents (`PANEL_DEFAULT_WIDTH`→`VIEW_DEFAULT_WIDTH`, `EDITOR_DEFAULT_WIDTH`→`READABLE_VIEW_DEFAULT_WIDTH`); update `stories/views/EditorView.stories.ts` (`surface:"editor"`→`readableWidth:true`); update `test/viewer-stories.test.mjs` (surface→readableWidth cases). TDD. Green: `pnpm -F obsidian-arrow-sandbox check`. **Blocks B, C-b, C-w, D.**

### Phase B — generator (haiku)  [Theme 1 · generator]
`packages/oasbox/src/commands/generate.mjs`: remove `surface` emission (view stub line ~268, story line ~323) → emit `readableWidth: true` for `--editor`, nothing otherwise; option desc (~379) drop "editor surface". Update `test/generate.test.mjs`. Green: `pnpm -F oasbox test`.

### Phase C-b — viewer behavior (sonnet)  [Themes 2,3,8]
`ComponentsIndex.ts` → filter `kind==="component"`; `ViewsIndex.ts`/`routeToPage.ts` → View detail route not under `/components` (decide `/views/<slug>` or unified `/stories/<slug>` — pick one, keep both index links working); `client.ts` → component canvas fills remaining space (View canvas stays pane-width); resolve `SettingsPanel` `kind:"view"` vs `componentPath:src/components` (decide View or Component; align). Green: check + browser render sanity (controller).

### Phase C-w — UI wording (haiku)  [Theme 6]
Exact edits per audit: `toolbar.ts:22` "Panel width"→"Pane width"; `home.ts:73` "Theme / panel"→"pane"; comments in `client.ts:34,44`, `layout.ts:5–6,11–13`, `StoryPage.ts:20`, dedupe `sandbox.css:103–104,352–353`; story titles `PanelView`/`EditorView`. Disjoint from C-b files where possible; if overlap on a file, sequence after C-b.

### Phase D — docs + skills (fan-out; haiku, skills sonnet)  [Themes 1,4,5,7]
Four concurrent writers, disjoint files, cite audit + Phase 0 terms:
- D1 root: `README.md`, `AGENTS.md` (drop promotion rule :141, `*Panel.ts` :138, surface docs; add ItemView/readableWidth/primitive-composed).
- D2 shipped: `docs/workflow.md`, `docs/prompts/*` (drop "not promoted yet", `readableWidth`, View/Component role hints, `WorkspaceLeaf`).
- D3 skills (sonnet): `obsidian-arrow-stories` (surface section+JSDoc+frontmatter), `obsidian-arrow-sandbox` ("editor surface", "Two-panel"→"Two-pane"), `obsidian-arrow-composition` (promotion/2+ framing); minors in `patterns`/`porting`.
- D4 oasbox: `packages/oasbox/README.md` (surface in table/output/mermaid; primitive/composed wording).

### Phase E — class reference (sonnet)  [system-model Layer C edit]
Make the sandbox class reference (`tools/viewer/ClassesPage` + its data) **comprehensive** — all Obsidian classes a dev can use — and link each group to the relevant Obsidian docs page for full detail. Prefer first per the CSS cascade. Independent; parallel with D. Green: check + browser render.

### Phase F — resizable chrome (sonnet)  [Theme 9 · enhancement]
Sandbox chrome (`tools/sandbox`): sidebar + details panel become resizable + collapsible (drag handle + collapse toggle; persist widths in localStorage), **separate** from the pane-width control. Sandbox-only (`oasbox-*`), never ported. Independent. Green: check + browser.

### Phase H — integrate + ship (opus review + controller)
`pnpm create:sync`; `pnpm -r check` + `-r build` green; browser sweep (all routes, editor readable-width, component canvas fill, filtered `/components`, resizable chrome); final whole-branch review (opus); bump `create-obsidian-arrow` (+`oasbox` if changed); **user** republishes (both if oasbox changed — oasbox first). Then push `main`.

## Self-review
- Coverage: audit Themes 1–9 → A/B (1), C-b (2,3,8), C-w (6), D (1,4,5,7), E (Layer C edit), F (9). ✅
- Sequencing honored: runtime contract (A) before generator (B) + content (C/D). ✅
- Parallelism: B ‖ C-b ‖ C-w ‖ D×4 ‖ E ‖ F after A; disjoint file-sets or controller-committed.
- Models: haiku for transcription/wording, sonnet for judgment/features, opus only for final review.
