# Guided Walkthrough — CLI Monorepo + oasbox

**Date:** 2026-07-04
**Purpose:** An end-to-end, decision-explained tour of what was built, captured live for review.
**Companion artifacts:** [spec](specs/2026-07-04-cli-monorepo-and-oasbox-design.md) · [plan](plans/2026-07-04-cli-monorepo-and-oasbox.md) · [diagrams reference](reference-diagrams.md) · [**system model & vocabulary**](system-model.md) · [**terminology audit**](terminology-audit.md)

**How this session runs:** one stage at a time; read-only/demo commands run live with output shown; mutating/outward actions shown-and-confirmed first; the user asks questions and gives feedback before advancing. This file is appended to as we go.

**Not shipped:** lives under `docs/superpowers/` (excluded from the scaffold template), so it's a source-repo review artifact only.

## Itinerary
1. Orientation & the monorepo
2. Scaffolding a new project (`create-obsidian-arrow create`)
3. The scaffolded project (standalone structure)
4. `oasbox` daily driver (generate / validate / test / dev)
5. The `surface` model (panel vs editor vs sandbox-chrome)
6. Refresh lifecycle (`create-obsidian-arrow refresh`)
7. Publish & sync (`create:sync`, template reassembly, `prepack`)
8. Verification & history cleanup

---

## Stage 1 — Orientation & the monorepo

### Layout (structure tree)
```
obsidian-arrow-sandbox/            root — private pnpm workspace (packages/*)
├─ packages/
│  ├─ sandbox/                     obsidian-arrow-sandbox (private) · the Arrow dev app
│  ├─ create-obsidian-arrow/       PUBLISHED · bin: create-obsidian-arrow · + template/
│  └─ oasbox/                      PUBLISHED · bin: oasbox · commander+chalk
├─ skills/                         8 skills · shared · installed separately (not shipped)
└─ docs/                           workflow/prompts (ship) · superpowers/ (dev artifacts)
```

### Layout (diagram)
```mermaid
flowchart TB
  subgraph ROOT["root — private pnpm workspace"]
    direction TB
    WS["pnpm-workspace.yaml<br/>packages/*"]
    subgraph PKGS["packages/"]
      SB["sandbox<br/>(private) — Arrow dev app"]
      COA["create-obsidian-arrow<br/>(published) — scaffolder + template/"]
      OB["oasbox<br/>(published) — in-project CLI"]
    end
    SK["skills/ (8, shared)"]
    DOCS["docs/ (workflow/prompts + superpowers)"]
  end
  SB -. "create:sync mirrors into" .-> COA
```

### Two CLIs, two invocation models
```mermaid
flowchart LR
  DEV(["you / an agent"])
  subgraph LIFE["create-obsidian-arrow — lifecycle (ephemeral: npx/bunx)"]
    C1["create &lt;dir&gt;"]
    C2["refresh [dir]"]
  end
  subgraph DAILY["oasbox — daily driver (pinned local devDep)"]
    O1["generate component/view/story"]
    O2["validate"]
    O3["test / dev"]
  end
  DEV --> LIFE
  DEV --> DAILY
  LIFE -. "scaffolds the project<br/>oasbox then works inside it" .-> DAILY
```

### Decisions
- **Monorepo:** the scaffolder's `template/` is a snapshot of the sandbox; one workspace lets us dev/test the CLIs against the live app and regenerate the template via `create:sync`. Packages still publish independently — the workspace never leaks to consumers.
- **Two CLIs, not one:** different moments. `create-obsidian-arrow` = lifecycle (bundles the template, used rarely); `oasbox` = daily driver (generate/validate, used constantly). Split → each single-purpose, each invoked the way that fits (ephemeral vs pinned-local — Stages 2–3).
- **`packages/*` layout:** conventional, unambiguous boundaries; root is pure `pnpm -r` orchestration. `skills/` + `docs/` stay at root (shared / dev artifacts).

### oasbox commands (preview — full tour in Stage 4)
| Command | Does | Notes |
|---|---|---|
| `oasbox generate component <Name> [--css]` | scaffold a primitive → `src/components/<Name>/` | `Parent/Child` → view-scoped component in `src/views/<Parent>/` |
| `oasbox generate view <Name> [--editor]` | scaffold a full-pane view (+ story) | `--editor` → `surface:"editor"` readable-width (Stage 5) |
| `oasbox generate story <Name> [--kind view\|component]` | story file only, for existing src | |
| `oasbox validate [--json]` | css/scope/imports + typecheck | `--json` = machine-readable |
| `oasbox test` / `oasbox dev` | pass-throughs to the project's PM | PM auto-detected from lockfile |

Invoke via the local bin (`oasbox …`) or any PM: `pnpm oasbox …` / `npx oasbox …` / `bunx oasbox …`.

### Links
- Project README: [`README.md`](../../README.md) (root; also overlaid into scaffolds)
- Monorepo dev guide: [`CONTRIBUTING.md`](../../CONTRIBUTING.md)
- Agent operating guide: [`AGENTS.md`](../../AGENTS.md)
- Authoring skill: [`skills/obsidian-arrow-stories/SKILL.md`](../../skills/obsidian-arrow-stories/SKILL.md)
- Design spec / plan: [`spec`](specs/2026-07-04-cli-monorepo-and-oasbox-design.md) · [`plan`](plans/2026-07-04-cli-monorepo-and-oasbox.md)

### Q&A / feedback
- **Publish decision:** push to GitHub, then `npm publish` what needs publishing (`create-obsidian-arrow`, `oasbox`) before Stage 2.

### Release (2026-07-04)
- **GitHub:** pushed `main` → `origin` (clean fast-forward `9eebb04..74e31be`). ✓
- **npm prechecks:** auth = `kylebrodeur`; `create-obsidian-arrow` latest `0.5.1` → publishing `0.5.2` (clean bump); `oasbox` name free (404) → first publish `0.1.0`. Dry-runs clean (oasbox 11 files; coa 82 files incl. synced template pinning `oasbox ^0.1.0`).
- **Publish order:** `oasbox@0.1.0` **then** `create-obsidian-arrow@0.5.2` (template pins the oasbox devDep).
- **Publish commands** (tree clean + pushed so git checks pass — never `--no-git-checks`). npm enforces 2FA/OTP on publish, so the user runs these with a fresh `--otp` each (the assistant does not handle OTP tokens). **oasbox first**:

```sh
cd /Users/kylebrodeur/workspace/arrow-ui/obsidian-arrow-sandbox/packages/oasbox && pnpm publish --otp=<code>

cd /Users/kylebrodeur/workspace/arrow-ui/obsidian-arrow-sandbox/packages/create-obsidian-arrow && pnpm publish --otp=<code>
```
- oasbox ships with a README as of this release; version stays `0.1.0` (never published, so no bump).
- (Alternative to per-publish OTP: an npm automation/granular token in `~/.npmrc`, or disabling "require 2FA for publish" — then plain `pnpm publish` works.)
- **PUBLISHED ✓ (2026-07-04)** — verified live on npm: `oasbox@0.1.0` (latest) and `create-obsidian-arrow@0.5.2`. The user ran the publishes (they always own `npm publish` + auth).
*(captured live)*


---

## Stage 2 — Scaffolding a new project

### Scaffold flow
```mermaid
flowchart TB
  A["pnpm dlx / npx create-obsidian-arrow create <dir>"] --> B["fetch published package from npm"]
  B --> C["copy bundled template/ → <dir>"]
  C --> D["restore _gitignore → .gitignore"]
  D --> E["package.json name = <dir> basename"]
  E --> F["git init"]
  F --> G["print PM-neutral next steps"]
  G --> H["standalone project: oasbox devDep + biome + husky + docs"]
```

### Decisions
- **Ephemeral, from the registry:** no install of the scaffolder; always the current template. `pnpm dlx create-obsidian-arrow@0.5.2` is the truest end-to-end test — it pulls exactly what consumers get.
- **Template is a complete standalone project:** Phase 2's reassembly means the copy already carries `biome.json`, `.gitignore` (as `_gitignore`), PM-neutral husky, docs, and a `package.json` pinning `oasbox ^0.1.0`. `create` only personalizes name + `git init`s.
- **`app.css` never ships:** proprietary Obsidian CSS is excluded; the user runs `pull-css` locally.

### Verified (live scaffold → /Users/kylebrodeur/workspace/oas-stage2-demo)
Fetched `create-obsidian-arrow@0.5.2` from npm → standalone project (18 top-level entries):
```
oas-stage2-demo/
├─ src/{main.ts, utilities.css, components/, views/, data/}
├─ tools/{viewer/, router/, sandbox/}      viewer+router+sandbox chrome
├─ stories/{components/, views/}
├─ test/ (6 suites)   scripts/ (checks, pull-css, port-css, install-skills, component-hash)
├─ index.html  vite.config.ts  tsconfig.json  biome.json  .gitignore
├─ .husky/pre-commit  (PM-neutral: ./node_modules/.bin/lint-staged + tsc)
├─ README.md  AGENTS.md  CLAUDE.md  docs/{workflow.md, prompts/}
├─ LICENSE  porting.config.example.json
└─ package.json  (name: oas-stage2-demo · private · oasbox ^0.1.0 devDep · no create:sync)
```
- name personalized ✓ · oasbox `^0.1.0` pinned ✓ · flat `lint-staged` glob ✓ · git initialized ✓
- `public/app.css` absent ✓ (correct)

### Q&A / feedback
*(captured live)*

---

## Stage 3 — Bring the scaffold to life (`~/workspace/oas-stage2-demo`)

Steps run in order; each result logged. Any breakage → **Findings & gaps** (bottom).

### Step 3.1 — install
- `pnpm install` → resolved published **oasbox@0.1.0** + arrow/codemirror/vite/biome; husky `prepare` ran; postinstall skills step printed guidance (no hang). ✓
- `node_modules/.bin/oasbox` wired; `pnpm oasbox` prints usage. ✓

### Step 3.2 — pull-css
- `pnpm run pull-css` → wrote **586.3KB** `public/app.css` from `/Applications/Obsidian.app/.../obsidian.asar`. ✓

### Step 3.3 — dev server
- `pnpm run dev` → Vite on `http://127.0.0.1:5174/`. ✓

### Step 3.4 — Chrome review (home)
- Home renders with real Obsidian styling; **"Obsidian styling … READY"** (app.css loaded, tokens resolve); nav = Components/Views/Tokens/Classes; toolbar width presets 280–800 + theme toggle. ✓
- (Chrome extension dropped once mid-session; reconnected via `tabs_context_mcp`.)

## Findings & gaps (for a future session)
*(none yet — appended as we hit anything broken/unwired)*

### Step 4.2 — generate component (Badge --css)
- `oasbox generate component Badge --css` → files created (imports sorted), story auto-appeared (9→10 via Vite glob HMR, no restart), and renders live (`.badge` "TODO" in the component canvas). ✓ **Proven end-to-end.**

## Enhancements (future sessions)
- **[chrome] Resizable/collapsible viewer chrome panels** — make the sidebar nav and the details/story-list panel independently **resizable + collapsible**, kept SEPARATE from the "Panel width" control (which stays artifact-only, since it measures what a ported view/component actually gets). Sandbox-chrome only (`tools/sandbox`, `oasbox-*`), so zero parity impact. Model: sidebar = collapse + drag-resize (auto-collapse when a details panel opens); details panel = drag-resize + manual collapse; persist widths in localStorage. A `<` collapse chevron already exists on the sidebar. Own small session. (Raised by user during Stage 4 with annotated screenshot.)

### BUG (found in Stage 4) — /components shows view-kind stories
- **Symptom:** `/components` lists `kind:"view"` stories (DiffViewer, ExampleView, SettingsPanel, EditorView, PanelView) alongside components.
- **Root cause:** `tools/viewer/ComponentsIndex.ts` maps over ALL `stories` with no kind filter; `ViewsIndex.ts` correctly does `stories.filter(s => s.kind === "view")`.
- **Fix:** in `ComponentsIndex.ts`, `const components = stories.filter(s => s.kind === "component")` and map over that (mirror ViewsIndex). One line.
- **Scope:** pre-existing; shipped in published template (create-obsidian-arrow@0.5.2). Requires patch → `create:sync` → bump → republish to reach consumers. (Raised by user in Stage 4.)

### Step 4.3 — generate view (panel surface)

### BUG/design (found in Stage 4) — component canvas is pane-constrained, not filling
- **Symptom:** viewing a `kind:"component"` (e.g. Badge) shows the component in a ~420px box (the "Panel width" value) with a resize handle and dead space to the right.
- **Root cause:** `tools/router/client.ts` applies `layoutState.width` (the Panel-width control) to BOTH the component canvas and the view canvas. That width models an Obsidian pane — meaningful for views, not for standalone primitives.
- **Desired:** view canvas → stays pane-width-constrained (Panel width = pane sim); component canvas → **fills remaining stage width** (primitive shown with room). Panel-width could optionally become an inner max-width for components, defaulting to fill.
- **Scope:** pre-existing; shipped in template. Pairs with the `/components` filter bug → one **viewer-polish session** (patch → create:sync → bump → republish). (Raised by user in Stage 4.)

- **(Step 4.3 result)** `oasbox generate view NotesView` → 4 files, `kind:"view"`; renders full-height at `/components/notes-view` (no readable-width wrapper — correct); appears in `/views` only. ✓

### DESIGN DECISION (raised in Stage 4) — collapse `surface` into `kind`
- **User feedback:** "`kind: view` + `surface: panel` — seems we added complexity; a view is a panel."
- **Diagnosis:** `surface` ("panel"|"editor") only applies to views (a component has no surface) → not orthogonal to `kind` → the default `kind:"view" surface:"panel"` reads doubled.
- **Proposed (recommended):** collapse to a single enum **`kind: "component" | "view" | "editor"`** (view = full-bleed panel/default; editor = readable-width view). Deletes the `surface` field. Touches `tools/viewer/stories.ts` (+validation), `discovery.ts`, `routeToPage.ts`, `client.ts` (editor wrapper), the oasbox `generate` templates, docs/skills. Shipped in template → refactor + republish. Pairs into a **viewer/model-polish session** with the `/components` filter and component-canvas-width findings.
- **Quick interim (optional):** stop emitting `surface:"panel"` in generated panel-view stories (default it silently); only editor views set a flag. 1-line generator change, no model change.

### DESIGN DECISION (revised, Obsidian-grounded) — `readableWidth` flag, not an `editor` kind
- **Obsidian model:** `WorkspaceLeaf` (pane) → `View`; plugins subclass **`ItemView`** for custom panels; the **editor** is **source mode of `MarkdownView`** (not its own view type); the 700px look is the **"Readable line length"** setting (`--file-line-width` / `.is-readable-line-width`).
- **Therefore:** "editor" is NOT a peer of "view" — it's a *view* rendered with readable line width. Supersedes the earlier `component|view|editor` idea.
- **Model to adopt:** `kind: "view" | "component"` (view = custom ItemView; component = primitive used inside a view) **+ a presentation flag `readableWidth?: boolean`** on views (default false = full-bleed; true = editor/reading look). Delete `surface` ("panel"|"editor") — "panel" was never an Obsidian view sub-type.
- **Scope:** replaces `surface` in `stories.ts`/validation/discovery/routeToPage/client (wrapper)/oasbox generate/docs/skills; shipped in template → refactor + republish. Part of the viewer/model-polish session.

### Step 4.4–4.8 — remaining tools (all proven live)
- **4.4 `generate view ReaderView --editor`** → `surface:"editor"` + `oas-readable-width` wrapper; renders at **700px centered in the 820 pane**. ✓
- **4.5 `generate component ChatView/Toolbar`** (view-scoped Parent/Child) → `src/views/ChatView/Toolbar.ts` + story with correct `../../../` import depth. ✓
- **4.6 `generate story Chip --kind component`** (for an existing bare component) → story-only; **refuses overwrite** on rerun. ✓
- **4.8a `oasbox validate`** → check:css/scope/imports + typecheck all pass; `ok: true`. ✓
- **4.8b `oasbox test`** → 51/51. ✓
- **4.8c `pnpm create:view DelegatedView`** → **delegates to `oasbox generate view`** (4 files created). ✓

**STAGE 4 COMPLETE** — every tool proven end-to-end against the *published* packages in a real scaffold.

---

## Session wrap-up (2026-07-04)

**Proven end-to-end:** publish → `npx create-obsidian-arrow` scaffold → `install`/`pull-css`/`dev` → `oasbox generate` (component/view/editor/Parent-Child/story) → auto-appears via HMR → renders live; `oasbox validate`/`test`; `create:view` delegation; correct `/views` filtering; editor readable-width; panel full-height.

**Locked:** the [system model](system-model.md) — `kind: view|component` + `readableWidth?` (drop `surface`), View=leaf-mounted `ItemView` / Component=embedded, primitive vs composed, import-share vs copy-share, CSS cascade.

**Next session — "viewer/model-polish"** (spec = [system-model.md](system-model.md) + [terminology-audit.md](terminology-audit.md)):
1. `surface` → `readableWidth` migration (runtime contract → generator → content/docs, per the audit's sequencing).
2. `/components` filters to `kind==="component"`; fix View story routing (`/components/<slug>`).
3. Component canvas fills remaining space (View canvas stays pane-width).
4. Drop the promotion rule; adopt View/ItemView/readable-line-length + primitive/composed language in docs/skills.
5. UI labels: "Panel width" → "Pane width", "Theme / panel" → "pane", story titles, stale/duplicate CSS comments.
6. Resolve the `SettingsPanel` `kind:"view"` vs `componentPath: src/components/` smell.
7. ➕ Enhancement: resizable/collapsible sandbox chrome panels.
Then `create:sync` → bump → republish.

---

## Viewer/model-polish — DONE & reviewed (2026-07-05)

All 7 items above shipped on `polish/viewer-model`, merged to `main` (fast-forward) with
version bumps (`0332dab`: oasbox 0.1.1 + create-obsidian-arrow 0.5.3 + template sync). Final
whole-branch review: **GO** — model fidelity PASS, coherence PASS, commit messages clean.
See [**review-2026-07-05-viewer-model-polish.md**](review-2026-07-05-viewer-model-polish.md).

**Post-review Minor items — ALL RESOLVED (2026-07-05):**
1. ✅ Stale "panel" comments → "pane" (frame.ts/sandbox.css/toolbar.ts/layout.ts/stories.ts; synced).
2. ✅ "Pane width" control now hidden on component/non-view pages via `pageState.widthControl` (was inert).
3. ✅ View detail pages route under `/views/<slug>`; component under `/components/<slug>`; wrong-prefix 404s. New `storyPath()` helper is the single source of truth. Also deleted the dead `@deprecated StoryPageView`.

See [review-2026-07-05-viewer-model-polish.md](review-2026-07-05-viewer-model-polish.md) for details. No open items remain.
