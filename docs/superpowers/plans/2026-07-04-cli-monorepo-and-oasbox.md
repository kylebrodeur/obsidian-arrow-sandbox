# CLI Monorepo + oasbox Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restructure the repo into a `packages/*` pnpm-workspace monorepo, split the CLI into two single-purpose published packages (`create-obsidian-arrow` scaffolder, `oasbox` in-project generator/validator built on commander + chalk), rename the story `chrome` field to `surface`, and resolve the CLI-overlap audit findings.

**Architecture:** One private workspace root; three packages (`sandbox`, `create-obsidian-arrow`, `oasbox`). `create-obsidian-arrow` is ephemeral (`npx`) and carries a full-project template mirrored from `sandbox`; `oasbox` is a pinned local devDep that generates/validates artifacts using metadata (`kind` + `surface`) that auto-selects the wrapper. Execution is PM-agnostic via lockfile detection; the dev repo standardizes on pnpm.

**Tech Stack:** Node ESM (`.mjs`), pnpm workspaces, commander, chalk, Vite + TypeScript (sandbox), `@arrow-js/core`, biome, node:test.

## Global Constraints

- **Node ESM only** — all CLIs are `.mjs` with `#!/usr/bin/env node`; package `type: module`.
- **PM-agnostic for consumers** — never hardcode `pnpm` in generated output or CLI execution; detect via lockfile (`bun.lockb`→`bun`, `pnpm-lock.yaml`→`pnpm`, `yarn.lock`→`yarn`, `package-lock.json`→`npm`; fallback `npm`). Dev repo uses pnpm.
- **Generated imports biome-sorted** — `src`/relative imports before package/tools imports (`../../src/...` before `../../tools/...`).
- **Arrow footguns** — no literal HTML comments in `html\`\``; attribute expr must be the entire value; `@event` handlers typed `Event`.
- **Vocabulary** — `surface` = `"panel"|"editor"` (view framing, ports); "sandbox chrome" = `oasbox-*` viewer frame (never ports/generated); `oas-shell-*`/`oas-readable-width` = portable structural utilities.
- **Naming** — "refresh" = pull fresh template files; "update" = genuine version updates. No `shell` verb/flag.
- **Verify green** — `pnpm -r check` and `pnpm -r build` pass; sandbox browser sweep clean (all routes render, surfaces correct, console clean).
- **Commits** use plain conventional messages — **NO `Co-Authored-By` / Claude / AI attribution byline, ever.**
- **CodeGraph** — after Phase 0 initializes it (`codegraph index`), keep it fresh: run **`codegraph sync`** at the end of every code-mutating phase (0,1,2,3,4) so the next phase's subagents query a current graph. Subagents should **open a task by orienting with CodeGraph, not grep**: `codegraph explore "<symbols or question>"` for call paths/related symbols, `codegraph node <symbol-or-file>` for one symbol's source + callers (or the MCP tools `codegraph_explore` / `codegraph_node` when available). If the CLI isn't installed, fall back to grep/read and skip sync.

---

## Execution Matrix — phases, parallelism, model assignment

```mermaid
flowchart TB
  P0["Phase 0 · Monorepo foundation<br/>(SERIAL · blocks all)"]
  P1["Phase 1 · chrome→surface rename<br/>(sandbox)"]
  P2["Phase 2 · create-obsidian-arrow<br/>(commander/refresh/PM-neutral)"]
  P3["Phase 3 · oasbox build"]
  P4["Phase 4 · Integration wiring"]
  P5["Phase 5 · Docs + skills"]
  P6["Phase 6 · Verification + publish dry-run"]
  P0 --> P1
  P1 --> P2
  P1 --> P3
  P2 --> P4
  P3 --> P4
  P4 --> P5
  P5 --> P6
```

| Phase | Tasks | Parallelizable? | Model | Rationale |
|---|---|---|---|---|
| **0 · Foundation** | 0.1–0.5 | ❌ serial (cross-cutting restructure) | **opus** | Highest-risk, touches every path/config; needs judgment |
| **1 · surface rename** | 1a code / 1b docs | ✅ 1a ‖ 1b (disjoint files) | 1a **sonnet**, 1b **haiku** | Mechanical rename with an exact spec |
| **2 · create-obsidian-arrow** | 2.1–2.4 | ✅ runs ‖ Phase 3 (separate package) | **sonnet** | Well-specified edits in one package |
| **3 · oasbox** | 3a skeleton → (3b,3c,3d,3e) → 3f | 3a first; then **3b‖3c‖3d‖3e**; then 3f | 3a **opus**; 3b–3e **sonnet ×4 parallel**; 3f **sonnet** | Skeleton is design-heavy (opus); generators are parallel, well-scoped (sonnet) |
| **4 · Integration** | 4.1–4.3 | ⚠️ mostly serial (depends on 2+3) | **sonnet** | Cross-package wiring |
| **5 · Docs + skills** | 5.1–5.5 (per file) | ✅ fully parallel (disjoint files) | **haiku ×N** (sonnet for skill logic) | Independent doc files |
| **6 · Verification** | 6.1–6.3 | ❌ serial final | **opus** + main-loop drives browser | Judgment + live verification |

**Orchestration:** run phases in graph order. Within a phase, dispatch the ✅-parallel tasks as concurrent subagents (one message, multiple `Agent` calls), each in a git worktree if they mutate overlapping trees. Review between tasks (subagent-driven-development). Phase 0 and Phase 6 are single-agent/serial.

**CodeGraph cadence:** Phase 0 runs `codegraph index` once (Task 0.5). At the **end of each phase** (after its commits land) run `codegraph sync` before dispatching the next phase, so subagents orient against a current graph. Each subagent's first move is `codegraph explore "<area>"` / `codegraph node <symbol>` rather than grep. Skip all of this if the `codegraph` CLI isn't installed.

---

## File Structure (post-restructure)

```
obsidian-arrow-sandbox/            # workspace root (private)
├─ pnpm-workspace.yaml             # packages: ["packages/*"]
├─ package.json                    # root orchestration: -r scripts, dev deps
├─ biome.json                      # shared config (root)
├─ .husky/  .github/               # shared CI/hooks (root-level, run -r)
├─ skills/  docs/                  # shared
└─ packages/
   ├─ sandbox/                     # was repo root
   │   package.json  vite.config.ts  tsconfig.json  index.html
   │   public/  src/  tools/  stories/  test/  scripts/(create:sync stays here? →moves to root)
   ├─ create-obsidian-arrow/
   │   package.json  index.mjs  cli/(commands)  template/  test/
   └─ oasbox/
       package.json  src/cli.mjs  src/commands/*  src/lib/*  templates/*  test/
```

---

## Phase 0 — Monorepo foundation  *(model: opus · serial)*

### Task 0.1: Create workspace skeleton

**Files:**
- Create: `pnpm-workspace.yaml`, root `package.json` (new orchestration role)
- Move: everything currently at repo root that belongs to the sandbox → `packages/sandbox/`

- [ ] **Step 1:** Create `pnpm-workspace.yaml`:

```yaml
packages:
  - "packages/*"
```

- [ ] **Step 2:** `git mv` the sandbox app into `packages/sandbox/`. Move: `src/`, `tools/`, `stories/`, `test/`, `public/`, `index.html`, `vite.config.ts`, `tsconfig.json`, `biome.json`, the sandbox `package.json`, `scripts/` (the check/create/port/pull scripts), `.husky/` if sandbox-scoped. Keep at root: `skills/`, `docs/`, `create-obsidian-arrow/` (moved in 0.3), `.github/`, `README.md`, `AGENTS.md`, `CLAUDE.md`.

```bash
mkdir -p packages/sandbox
git mv src tools stories test public index.html vite.config.ts tsconfig.json scripts packages/sandbox/
git mv package.json packages/sandbox/package.json
git mv biome.json packages/sandbox/biome.json   # or keep shared at root — see 0.4
```

- [ ] **Step 3:** Write root `package.json` (private, orchestration only):

```json
{
  "name": "obsidian-arrow-workspace",
  "private": true,
  "type": "module",
  "scripts": {
    "check": "pnpm -r check",
    "build": "pnpm -r build",
    "test": "pnpm -r test",
    "dev": "pnpm -F obsidian-arrow-sandbox dev",
    "create:sync": "node packages/create-obsidian-arrow/scripts/sync-template.mjs",
    "skills:install": "node packages/sandbox/scripts/install-skills.mjs --force"
  },
  "devDependencies": { "husky": "<copy version>" }
}
```

- [ ] **Step 4:** Verify tree: `ls packages/sandbox/src` resolves. Do **not** run install yet.
- [ ] **Step 5:** Commit: `chore: move sandbox app into packages/sandbox`.

### Task 0.2: Fix sandbox package internal paths

**Files:** `packages/sandbox/package.json`, `packages/sandbox/tsconfig.json`, `packages/sandbox/vite.config.ts`, `packages/sandbox/scripts/*.mjs`

- [ ] **Step 1:** In `packages/sandbox/package.json` keep `"name": "obsidian-arrow-sandbox"`, `"private": true`. Ensure scripts still reference `scripts/*.mjs` (now package-relative — unchanged since they moved together).
- [ ] **Step 2:** Confirm `tsconfig.json`/`vite.config.ts` use relative paths (they do — no repo-root refs). If any path escaped the package (e.g. `../`), fix to package-relative.
- [ ] **Step 3:** `pull-app-css.mjs` writes `public/app.css` — confirm cwd assumptions hold when run via `pnpm -F obsidian-arrow-sandbox pull-css`.
- [ ] **Step 4:** Commit: `chore: fix sandbox package-relative paths`.

### Task 0.3: Relocate create-obsidian-arrow into packages/

**Files:** `create-obsidian-arrow/` → `packages/create-obsidian-arrow/`; its `scripts/sync-template.mjs` path logic.

- [ ] **Step 1:** `git mv create-obsidian-arrow packages/create-obsidian-arrow`.
- [ ] **Step 2:** Fix `sync-template.mjs`: source is now `packages/sandbox`, dest `packages/create-obsidian-arrow/template`. Update `repoRoot`/`pkgRoot` resolution and `EXCLUDE_TOP` (drop `create-obsidian-arrow`; add nothing — it's outside `packages/sandbox` now).

```js
// sync-template.mjs — new anchors
const here = path.dirname(fileURLToPath(import.meta.url));       // packages/create-obsidian-arrow/scripts
const pkgRoot = path.resolve(here, "..");                        // packages/create-obsidian-arrow
const sandboxRoot = path.resolve(pkgRoot, "..", "sandbox");      // packages/sandbox
const templateDir = path.join(pkgRoot, "template");
// copyDir(sandboxRoot, templateDir) with EXCLUDE_REL for docs/superpowers, node_modules, etc.
```

- [ ] **Step 3:** Commit: `chore: move create-obsidian-arrow into packages/`.

### Task 0.4: Shared config + husky/CI at root

**Files:** root `biome.json` (decide shared vs per-package), `.husky/`, `.github/workflows/ci.yml`

- [ ] **Step 1:** Keep **one** `biome.json` at root; each package's `lint`/`format`/`check` runs `biome check .` from its own dir (biome walks up to find config). Verify by running `pnpm -F obsidian-arrow-sandbox exec biome check .` after install.
- [ ] **Step 2:** Move husky to root; `lint-staged` config targets `packages/**`. Update `.github/workflows/ci.yml` to `pnpm -r ci`.
- [ ] **Step 3:** Commit: `chore: root-level biome/husky/CI for workspace`.

### Task 0.5: Install + green baseline

- [ ] **Step 1:** `pnpm install` at root (links workspace).
- [ ] **Step 2:** Run `pnpm -F obsidian-arrow-sandbox check`. Expected: PASS (same 56+ tests, css/scope/imports).
- [ ] **Step 3:** Run `pnpm -F obsidian-arrow-sandbox build`. Expected: PASS.
- [ ] **Step 4:** Run `pnpm create:sync`; confirm `packages/create-obsidian-arrow/template/` regenerates from `packages/sandbox`.
- [ ] **Step 5:** Commit: `chore: green workspace baseline`.
- [ ] **Step 6:** Initialize CodeGraph at the repo root (paths just moved wholesale, so index from scratch): run `codegraph index` and verify `.codegraph/` is created. If the `codegraph` CLI is not installed, note it and skip — do not block the phase. No commit (`.codegraph/` is local; add it to root `.gitignore` if not already ignored).

---

## Phase 1 — `chrome` → `surface` rename  *(1a: sonnet, 1b: haiku · parallel)*

**Rename spec (applies to all Phase 1 tasks):** field `chrome` → `surface`; values unchanged (`"panel" | "editor"`); default `"panel"`. Validation message `"chrome" must be…` → `"surface" must be…`. Demo story renames: `ViewShell`→`PanelView`, `EditorShell`→`EditorView`, `ComponentShell` stays (it's the card structural example, retitle "Structural / Card"). Slugs update accordingly (`panel-view`, `editor-view`).

### Task 1a: Rename in sandbox code  *(model: sonnet)*

**Files (all under `packages/sandbox/`):** `tools/viewer/stories.ts`, `tools/viewer/discovery.ts`, `tools/router/routeToPage.ts`, `tools/sandbox/layout.ts` (constant names only if they say `EDITOR`—keep), `scripts/create-view.mjs`, `src/utilities.css` (comment), `stories/views/ViewShell.stories.ts`→`PanelView.stories.ts`, `stories/views/EditorShell.stories.ts`→`EditorView.stories.ts`, `test/viewer-stories.test.mjs`.

- [ ] **Step 1 (failing test):** In `test/viewer-stories.test.mjs`, rename the two chrome tests to `surface`:

```js
test("validateStoryDef accepts surface: panel and surface: editor", () => {
  const base = { variants: { default: () => {} } };
  assert.deepEqual(validateStoryDef({ ...base, surface: "panel" }), { ok: true });
  assert.deepEqual(validateStoryDef({ ...base, surface: "editor" }), { ok: true });
});
test("validateStoryDef rejects invalid surface", () => {
  const r = validateStoryDef({ variants: { default: () => {} }, surface: "wide" });
  assert.equal(r.ok, false);
  assert.match(r.reason, /surface/);
});
```

- [ ] **Step 2:** Run `pnpm -F obsidian-arrow-sandbox test`. Expected: FAIL (surface unknown).
- [ ] **Step 3:** In `stories.ts`: rename the `chrome?` field → `surface?` (JSDoc updated), and validation block `"chrome" in def` → `"surface" in def` with message `'"surface" must be "panel" or "editor"'`.
- [ ] **Step 4:** In `discovery.ts`: `chrome: "panel" | "editor"` → `surface`; `chrome: def.chrome ?? "panel"` → `surface: def.surface ?? "panel"`.
- [ ] **Step 5:** In `routeToPage.ts`: `story.chrome === "editor"` → `story.surface === "editor"`.
- [ ] **Step 6:** In `create-view.mjs`: generated story `chrome: "editor"` → `surface: "editor"`; help text unchanged (`--editor`).
- [ ] **Step 7:** `git mv` the two demo stories; update their `defineStories` (`chrome:` → `surface:`), `title` ("Shells / View Shell"→"Views / Panel View", "Shells / Editor Shell"→"Views / Editor View"), and any imports.
- [ ] **Step 8:** `src/utilities.css` comment: keep `oas-readable-width` docs; no `chrome` mention.
- [ ] **Step 9:** Run `pnpm -F obsidian-arrow-sandbox check`. Expected: PASS.
- [ ] **Step 10:** Commit: `refactor: rename story chrome field to surface`.

### Task 1b: Rename in docs + skills  *(model: haiku · parallel with 1a)*

**Files:** `AGENTS.md`, `skills/obsidian-arrow-stories/SKILL.md`, any doc referencing `chrome:`.

- [ ] **Step 1:** In `AGENTS.md` and `skills/obsidian-arrow-stories/SKILL.md`, replace the `chrome?: "panel" | "editor"` field docs with `surface?: "panel" | "editor"` (same prose, new name). Update the description list (`… kind, chrome, decorator …` → `… kind, surface, decorator …`).
- [ ] **Step 2:** Grep to confirm no stray `chrome:` in docs/skills: `grep -rn "chrome" docs skills` returns only "sandbox chrome" prose (intended).
- [ ] **Step 3:** Commit: `docs: rename chrome→surface in docs and skills`.

---

## Phase 2 — create-obsidian-arrow on commander  *(model: sonnet · parallel with Phase 3)*

**Files (all under `packages/create-obsidian-arrow/`):** `package.json` (add `commander`, `chalk`), `index.mjs` (thin bin → `cli/`), `cli/create.mjs`, `cli/refresh.mjs`, `cli/detect-pm.mjs`, `test/cli.test.mjs`.

**Interfaces produced:**
- `detectPM(dir) → { name: "pnpm"|"npm"|"bun"|"yarn", exec: string[] }` (shared shape reused by oasbox — copy, don't cross-import between published packages).

### Task 2.1: PM detection helper + test  *(sonnet)*

- [ ] **Step 1 (test):** `test/cli.test.mjs`:

```js
import { detectPM } from "../cli/detect-pm.mjs";
test("detectPM reads lockfile", () => {
  // fixture dir with pnpm-lock.yaml → pnpm
  assert.equal(detectPM(fixture("pnpm")).name, "pnpm");
  assert.equal(detectPM(fixture("bun")).name, "bun");
  assert.equal(detectPM(fixture("none")).name, "npm"); // fallback
});
```

- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement `detect-pm.mjs`:

```js
import fs from "node:fs";
import path from "node:path";
const LOCK = [["bun.lockb","bun"],["pnpm-lock.yaml","pnpm"],["yarn.lock","yarn"],["package-lock.json","npm"]];
export function detectPM(dir = process.cwd()) {
  for (const [file, name] of LOCK) if (fs.existsSync(path.join(dir, file))) return { name, exec: runner(name) };
  return { name: "npm", exec: runner("npm") };
}
function runner(name){ return name === "yarn" ? ["yarn"] : [name, "run"]; }
```

- [ ] **Step 4:** Run → PASS. **Step 5:** Commit: `feat(coa): PM detection helper`.

### Task 2.2: `refresh` command (renamed from update)  *(sonnet)*

- [ ] **Step 1 (test):** assert `refresh --dry-run` on a fixture lists managed files and touches none; assert the word "update" is gone from help.
- [ ] **Step 2:** FAIL. **Step 3:** Port the existing `update()` logic into `cli/refresh.mjs`; keep the `MANAGED` set and `--dry-run`; make final guidance PM-neutral (use `detectPM`). Update output copy: "Refreshed …", "Update skills separately with `<pm> run skills:update`".
- [ ] **Step 4:** PASS. **Step 5:** Commit: `feat(coa): rename update→refresh, PM-neutral output`.

### Task 2.3: `create` command + commander wiring  *(sonnet)*

- [ ] **Step 1 (test):** `create <tmp>` scaffolds, git-inits, names the project, and adds `oasbox` to the scaffold's `devDependencies`; next-steps are PM-neutral.
- [ ] **Step 2:** FAIL. **Step 3:** Port `scaffold()` into `cli/create.mjs`; after copy, edit target `package.json` to add `"oasbox": "^<version>"` under `devDependencies`. Wire `index.mjs` with commander:

```js
import { program } from "commander";
program.name("create-obsidian-arrow");
program.command("create <dir>").action(create);
program.command("refresh [dir]").option("--dry-run").action(refresh);
program.argument("[dir]").action((d)=>d&&create(d)); // bare `create-obsidian-arrow my-app`
program.parse();
```

- [ ] **Step 4:** PASS. **Step 5:** Commit: `feat(coa): commander CLI + scaffold adds oasbox devDep`.

### Task 2.4: `--json` + green  *(sonnet)*

- [ ] **Step 1:** Add `--json` to `refresh`/`create` emitting `{action, written:[…], pkgChanges:[…]}`. Test asserts valid JSON on stdout.
- [ ] **Step 2:** `pnpm -F create-obsidian-arrow check`. PASS. **Step 3:** Commit: `feat(coa): --json output`.

---

## Phase 3 — oasbox build  *(3a: opus → 3b–3e: sonnet ×4 parallel → 3f: sonnet)*

**Files (all under `packages/oasbox/`):** `package.json` (`bin:{oasbox:"src/cli.mjs"}`, deps `commander`,`chalk`), `src/cli.mjs`, `src/lib/detect-pm.mjs`, `src/lib/run.mjs`, `src/lib/emit.mjs` (json/text output), `src/commands/generate.mjs`, `src/commands/validate.mjs`, `src/commands/test.mjs`, `src/commands/dev.mjs`, `templates/component.ts.tmpl`, `templates/view.ts.tmpl`, `templates/view-editor.ts.tmpl`, `templates/story.ts.tmpl`, `templates/*.css.tmpl`, `templates/state.ts.tmpl`, `test/*.test.mjs`.

### Task 3a: CLI skeleton — commander, chalk, PM run, emit  *(model: opus · blocks 3b–3e)*

**Interfaces produced:**
- `run(script, args, {cwd}) → exitCode` — resolves PM via `detectPM`, spawns `<pm> run <script> -- <args>`, inherits stdio.
- `emit(data, {json})` — `json` → `JSON.stringify(data)`; else chalk-formatted human output.
- `resolveProjectRoot()` — nearest ancestor with `package.json`; throw if none.

- [ ] **Step 1 (test):** `test/cli.test.mjs`: `oasbox` no-args exits 0 with usage; unknown command exits 1; `--json` on a data command emits parseable JSON; not-in-project exits 1.
- [ ] **Step 2:** FAIL. **Step 3:** Implement `detect-pm.mjs` (copy of 2.1), `run.mjs`, `emit.mjs`, and `cli.mjs`:

```js
#!/usr/bin/env node
import { program } from "commander";
import { registerGenerate } from "./commands/generate.mjs";
import { registerValidate } from "./commands/validate.mjs";
import { registerTest } from "./commands/test.mjs";
import { registerDev } from "./commands/dev.mjs";
program.name("oasbox").description("obsidian-arrow in-project CLI");
program.option("--json", "machine-readable output");
registerGenerate(program); registerValidate(program); registerTest(program); registerDev(program);
program.parseAsync();
```

- [ ] **Step 4:** PASS. **Step 5:** Commit: `feat(oasbox): CLI skeleton (commander, chalk, PM run, emit)`.

### Task 3b: `generate component`  *(model: sonnet · parallel)*

**Consumes:** `emit`, `resolveProjectRoot` from 3a.
**Produces:** `generateComponent(name, {css, json}) → {created: string[]}`.

- [ ] **Step 1 (test):** generating `Foo` creates `src/components/Foo/Foo.ts` + `stories/components/Foo.stories.ts`; `--css` adds `Foo.css`; story imports are `src`-first; `--json` lists created files.
- [ ] **Step 2:** FAIL. **Step 3:** Implement using `templates/component.ts.tmpl` + `templates/story.ts.tmpl` (story sets no `surface`, `kind` auto from path). Ensure biome-sorted imports.
- [ ] **Step 4:** PASS + `oasbox validate` on the output passes. **Step 5:** Commit: `feat(oasbox): generate component`.

### Task 3c: `generate view` (+ `--editor`)  *(model: sonnet · parallel)*

**Produces:** `generateView(name, {editor, json}) → {created}`.

- [ ] **Step 1 (test):** `view Bar` creates `src/views/Bar/{Bar.ts,Bar.css,state.ts}` + `stories/views/Bar.stories.ts` with `kind:"view", surface:"panel"`, `Bar.ts` uses `oas-shell-view`; `--editor` → story `surface:"editor"` and `Bar.ts` body wrapped in `oas-readable-width`; imports sorted; clean nesting.
- [ ] **Step 2:** FAIL. **Step 3:** Implement with `view.ts.tmpl` / `view-editor.ts.tmpl` (reuse the clean-indent `settingsBlock` approach from current `create-view.mjs`), `state.ts.tmpl`, `story.ts.tmpl`.
- [ ] **Step 4:** PASS + generated output passes `oasbox validate`. **Step 5:** Commit: `feat(oasbox): generate view + --editor`.

### Task 3d: `generate story`  *(model: sonnet · parallel)*

**Produces:** `generateStory(name, {kind, json})` — story file only for existing src.

- [ ] **Step 1 (test):** `story Baz --kind view` writes `stories/views/Baz.stories.ts` importing `../../src/views/Baz/Baz`; refuses if the story already exists.
- [ ] **Step 2:** FAIL. **Step 3:** Implement from `story.ts.tmpl`. **Step 4:** PASS. **Step 5:** Commit: `feat(oasbox): generate story`.

### Task 3e: `validate` / `test` / `dev`  *(model: sonnet · parallel)*

**Produces:** `validate({json})`, `test()`, `dev()` — via `run` (PM detection).

- [ ] **Step 1 (test):** `validate` invokes `check:css`,`check:scope`,`check:imports`,`typecheck` (assert via a stubbed `run`); `--json` aggregates `{check, ok, violations}`; `dev`/`test` delegate to `<pm> run`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement the three command modules; `validate` sequences the checks and aggregates results; `dev`/`test` are thin `run` pass-throughs.
- [ ] **Step 4:** PASS. **Step 5:** Commit: `feat(oasbox): validate/test/dev`.

### Task 3f: stub-rot guard + package green  *(model: sonnet)*

- [ ] **Step 1 (test):** integration test — for each generator, generate into a temp copy of the sandbox and assert `oasbox validate` passes and biome is clean.
- [ ] **Step 2:** FAIL if any stub is malformed; fix stub. **Step 3:** `pnpm -F oasbox check`. PASS. **Step 4:** Commit: `test(oasbox): generated output passes validate`.

---

## Phase 4 — Integration wiring  *(model: sonnet · mostly serial)*

### Task 4.1: Retire the broken shipped test + superseded scripts

- [ ] **Step 1:** Delete `packages/sandbox/test/oasbox-cli.test.mjs` (the CLI now lives in `packages/oasbox` with its own tests). Confirm `create:sync` no longer ships it.
- [ ] **Step 2:** Decide `create-view.mjs`/`create-component.mjs` in sandbox: keep as thin `pnpm` scripts that shell to `oasbox generate` **or** remove and rely on `oasbox`. Recommended: keep `create:view`/`create:component` scripts delegating to `oasbox generate` so `pnpm` users retain the shortcut. Update them to `oasbox generate view/component "$@"`.
- [ ] **Step 3:** `pnpm -r check`. PASS. **Step 4:** Commit: `chore: retire duplicate oasbox test; scripts delegate to oasbox`.

### Task 4.2: Template carries oasbox devDep + sync

- [ ] **Step 1:** Ensure `packages/sandbox/package.json` (the template source) lists `oasbox` in `devDependencies` so scaffolds get it pinned. Re-run `pnpm create:sync`.
- [ ] **Step 2:** `pnpm -F create-obsidian-arrow test` (scaffold fixture has oasbox devDep). PASS. **Step 3:** Commit: `chore: scaffolds pin oasbox devDep`.

### Task 4.3: Root orchestration scripts final

- [ ] **Step 1:** Confirm root `pnpm check`/`build`/`test` fan out via `-r`; `create:sync` path correct. **Step 2:** `pnpm -r check && pnpm -r build`. PASS. **Step 3:** Commit: `chore: finalize root orchestration`.

---

## Phase 5 — Docs + skills  *(model: haiku ×N parallel; sonnet for skill logic)*

Each task edits **disjoint files** → dispatch concurrently.

- **5.1 `README.md`** (haiku): document the monorepo layout, the two CLIs, ephemeral-`create` / pinned-`oasbox` invocation, `npx`/`bunx` for any PM. Fix skill count if changed.
- **5.2 `AGENTS.md`** (sonnet): add an "oasbox" section (the daily driver, verbs, `--json`), the `surface` field, the `create-obsidian-arrow create`/`refresh` lifecycle, PM-agnostic notes.
- **5.3 `docs/workflow.md`** (haiku): fresh-machine → running now includes `pnpm install` at root, `pnpm -F obsidian-arrow-sandbox dev`, and `oasbox generate` for authoring.
- **5.4 `skills/obsidian-arrow-stories/SKILL.md`** (sonnet): `surface` field, `oasbox generate view/component`, remove any `create-view.mjs`-specific wording; note stub = minimal, demo = rich example.
- **5.5 `skills/obsidian-arrow-sandbox` + `obsidian-arrow-css`** (haiku): clarify "sandbox chrome (`oasbox-*`)" vs the `oasbox` CLI to avoid the name overlap; point authoring at `oasbox`.

Each: edit → `grep` self-check → commit `docs: <file> for CLI/monorepo/surface`.

---

## Phase 6 — Verification + publish dry-run  *(model: opus + main-loop browser · serial)*

### Task 6.1: Workspace green
- [ ] `pnpm -r check` + `pnpm -r build` green. Commit if any fixups.

### Task 6.2: Browser visual sweep (main loop drives Chrome)
- [ ] `pnpm -F obsidian-arrow-sandbox dev`; sweep all routes via `navigation.navigate`; assert render + no console errors; confirm `surface:editor` (readable width 700/centered, pane 820) and `surface:panel` (full-bleed) and component canvas. Screenshot the two renamed demos.

### Task 6.3: Publish dry-run
- [ ] `pnpm -F create-obsidian-arrow pack` and `pnpm -F oasbox pack`; inspect tarball `files` (bins, template, templates present; no stray). Scaffold into a temp dir from the packed tarball; run `<pm> install` + `oasbox validate` in the scaffold. Commit: `chore: publish dry-run verified`.

---

## Self-Review

- **Spec coverage:** §2 vocabulary → P1 (rename) + P5.5 (chrome/oasbox clarify). §3 layout → P0. §4 invocation → P2.3 (devDep) + P4.2 + P5. §5 create-obsidian-arrow → P2. §6 oasbox → P3. §7 sandbox changes → P1. §8 findings → P4.1 (test), P3a (PM/drift), P2.2 (refresh), P5 (docs), P2/P3 (PM lock-in). §9 testing → P3f, P6. ✅ all covered.
- **Placeholders:** none — mechanical file-moves are exact `git mv` ops verified by `pnpm -r check`; novel code (PM detect, CLI skeleton, generators) has code blocks.
- **Type consistency:** `detectPM`, `run`, `emit`, `generateComponent/View/Story`, `surface` used consistently across tasks.
- **Open detail (flagged, not a blocker):** biome shared-config vs per-package (Task 0.4) — resolve empirically during 0.5; if biome can't find root config from a package dir, add a per-package `biome.json` extending the root.
