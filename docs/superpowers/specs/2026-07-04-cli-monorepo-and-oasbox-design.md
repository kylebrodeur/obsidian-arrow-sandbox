# CLI Monorepo + oasbox Design Spec

**Date:** 2026-07-04
**Scope:** Restructure the repo into a `packages/*` monorepo; split the CLI
surface into two single-purpose published packages (`create-obsidian-arrow`,
`oasbox`); rebuild `oasbox` as a real commander-based generator/validator; rename
the story `chrome` field to `surface`; resolve the CLI-overlap audit findings.

---

## 1. Goals

1. Two **clear, contained, single-purpose** CLIs with no functional overlap.
2. Both work for **any package manager** (bun/npm/pnpm/yarn) for end users.
3. A **monorepo** where everything resolves in development and each CLI publishes
   independently.
4. `oasbox` becomes the **in-project daily driver** for humans and agents:
   deterministic generation, validation, and testing of components/views/stories.
5. Kill the terminology collision around "shell"/"chrome".
6. Resolve every confirmed CLI-audit finding.

---

## 2. Vocabulary (resolves the "shell"/"chrome" collision)

Three distinct concepts that were all wearing the word "shell"/"chrome":

- **Sandbox chrome** — the viewer's own frame/toolbar/sidebar/canvas (`oasbox-*`
  classes, `tools/sandbox/`). Displays any story; the generic frame that shows an
  individual `kind:"component"` in isolation. **Chrome-only, never ported, never
  generated.**
- **Surface** — which Obsidian context a *view* replicates: `"panel"` (workspace
  leaf) or `"editor"` (markdown, readable line width). A story field. **Ports.**
- **Structural utilities** — portable building blocks used *inside* an artifact:
  `oas-shell-view`, `oas-shell-panel`, `oas-readable-width`. **Ports.**

**Rename:** the story field `chrome: "panel" | "editor"` → `surface: "panel" |
"editor"` so it stops colliding with "sandbox chrome". (One commit old; cheap.)

### The three framing states = `kind` + `surface`

| State | Metadata | Replicates | Auto-wrapper | Ports? |
|---|---|---|---|---|
| Panel | `kind:view, surface:panel` | Obsidian workspace-leaf panel | full-bleed | ✅ view |
| Editor | `kind:view, surface:editor` | Obsidian markdown editor | `oas-readable-width` | ✅ view |
| Component | `kind:component` | primitive shown in isolation | sandbox chrome / component canvas | ❌ chrome only |

The correct wrapper is a **pure function of `kind` + `surface`**, applied
automatically at render (sandbox) and baked into the stub at generation. There is
**no `shell` verb and no `--shell` flag.** The CLI only *sets the metadata*.

---

## 3. Monorepo layout (`packages/*`)

```
obsidian-arrow-sandbox/              # workspace ROOT (private, never published)
├─ pnpm-workspace.yaml               # packages: ["packages/*"]
├─ package.json                      # root: workspace + dev orchestration scripts
├─ skills/   docs/                   # shared; skills publish to the marketplace
└─ packages/
   ├─ sandbox/                       # the Arrow dev app (the old root)
   │    package.json "obsidian-arrow-sandbox" (private)
   │    src/ tools/ stories/ test/ public/ index.html vite.config.ts tsconfig.json …
   │    └─ source of truth that template/ mirrors
   ├─ create-obsidian-arrow/         # PUBLISHED · scaffolder
   │    bin: create-obsidian-arrow → index.mjs   (create + refresh)
   │    template/                    # synced snapshot of packages/sandbox
   └─ oasbox/                        # PUBLISHED · in-project CLI
        bin: oasbox → src/cli.mjs    (generate · validate · test · dev)
        commander + chalk deps · templates/ (deterministic artifact stubs)
```

- **Dev resolution:** one `pnpm install` at root; workspace symlinks each
  package's bin to its live source. `pnpm -F oasbox test`, and `oasbox …` runs
  the live source against `packages/sandbox`.
- **Publish:** each package ships independently (own version, bin, bundled
  templates). `create:sync` mirrors `packages/sandbox` → `create-obsidian-arrow/template/`.
- **Consume:** no workspace, no leaked deps. Both CLIs arrive via
  `npx`/`bunx`/`dlx`. The dev monorepo standardizes on pnpm; **PM-agnosticism is a
  consumer concern only.**

---

## 4. Invocation model

| Tool | How | Why |
|---|---|---|
| `create-obsidian-arrow` (`create`, `refresh`) | **ephemeral** — `npx`/`pnpm dlx`/`bunx` | bundles the whole template; used rarely; `refresh` must pull the *newest* tooling — pinning would be self-contradictory |
| `oasbox` (`generate`/`validate`/`test`/`dev`) | **local devDep** added by the scaffold; run via `pnpm oasbox`/`pnpm exec oasbox` (any PM) | daily driver: fast, **version-pinned** (reproducible for humans + agents), discoverable in `package.json` |

Principle: **pin what you run constantly; fetch-latest what you run rarely.**
Fallbacks stay open (`npx oasbox …` one-off; swap runner per PM), but the
documented default for agents is the pinned local `oasbox`.

---

## 5. `create-obsidian-arrow` (packages/create-obsidian-arrow)

Rebuilt on **commander + chalk**, with `--json` where machine-readable.

Commands:
- `create <dir>` — scaffold a new project from `template/` (git init, name,
  restore `.gitignore`, add `oasbox` to the scaffold's `devDependencies`).
- `refresh [dir]` — **renamed from `update`.** Refresh *managed* tooling files
  from the bundled template + merge `package.json` scripts/missing deps. Managed
  set unchanged (`scripts/`, `tools/`, `docs/`, `.github/`, `.husky/`,
  `biome.json`, `AGENTS.md`, `CLAUDE.md`, `src/main.ts`, `src/utilities.css`,
  `test/`). Keeps `--dry-run`.

PM-neutral output: next-steps and refresh guidance detect the PM (lockfile) or
print neutral instructions instead of hardcoding `pnpm`.

> **Naming rule:** "refresh" = pull *fresh* files from the template. "update" is
> reserved for genuine version updates (e.g. `oasbox`'s own `skills` update).

---

## 6. `oasbox` (packages/oasbox) — the in-project CLI

Built on **commander + chalk**, PM-agnostic execution, `--json` mode on every
command that emits data (generators report created files; validators report
violations; all machine-consumable for agents).

### Execution model
- **Task delegation** (`test`, `dev`, `validate` sub-checks that are pnpm scripts)
  → detect the PM from the lockfile (`bun.lockb`→bun, `pnpm-lock.yaml`→pnpm,
  `yarn.lock`→yarn, `package-lock.json`→npm; fallback npm) and run `<pm> run
  <script>`. `package.json` scripts stay the single source of truth.
- `dev` is an explicit **pass-through** to `<pm> run dev`.

### Commands
- `generate component <Name> [--css]` → `src/components/<Name>/…` + story
  (`kind:"component"`).
- `generate view <Name> [--editor]` → `src/views/<Name>/{<Name>.ts,<Name>.css,
  state.ts}` + story (`kind:"view", surface:"panel"`; `--editor` →
  `surface:"editor"` + `oas-readable-width` wrapper). Stub uses `oas-shell-view`.
- `generate story <Name>` → story file only, for existing `src`.
- `validate` → `check:css` + `check:scope` + `check:imports` + `tsc` (via PM
  detection); `--json` emits structured violations.
- `test` → run the suite (PM detection).
- `dev` → pass-through.

**Generation is metadata-driven:** the command sets `kind`/`surface`; the matching
wrapper/structure is applied automatically. Deterministic stubs carry the correct
folder shape, starter code, and standard imports (biome-sorted: `src` import
before the `oasbox`/tools import).

### Templates (§ artifact catalog)
`oasbox/templates/` holds small authored stubs (component, view, view-editor,
story). Distinct from `create-obsidian-arrow`'s single full-project template.
The **CSS utility is the single source of truth for structural behavior** — stubs
and demo stories both just apply `oas-shell-*`/`oas-readable-width`, so pattern
changes propagate through CSS (proven by the `min-height` change). **No lockstep
machinery** between stubs and demo stories. Guard: a test asserts `oasbox generate`
output passes `oasbox validate`.

---

## 7. Sandbox changes (packages/sandbox)

- **`chrome` → `surface`** rename across `tools/viewer/stories.ts` (field +
  validation + JSDoc), `discovery.ts`, `routeToPage.ts` (`EDITOR_DEFAULT_WIDTH`
  branch), and the `create-view` generator (now owned by oasbox but the sandbox
  scripts remain until migrated).
- **Rename demo stories** for honesty: `ViewShell` → **Panel View**, `EditorShell`
  → **Editor View**, `ComponentShell` → a structural-utility (card) example. They
  are *surface/utility examples*, not a "shell" artifact class.
- Keep `oas-shell-view` (with the header/footer `min-height` + expandable-footer
  contract) and `oas-readable-width` utilities as the portable structural source.

---

## 8. Audit findings — resolutions (all confirmed)

- **Broken shipped test** (`template/test/oasbox-cli.test.mjs` referencing a path
  absent in scaffolds): the oasbox CLI test now lives in `packages/oasbox`; it is
  **not** part of the sandbox template. Template no longer ships a test for a CLI
  it doesn't contain.
- **Drift** (curated command list vs `package.json`): resolved by PM-detection
  delegation for script-backed commands (source of truth = `package.json`), plus a
  test asserting oasbox's script-backed commands map to real scripts.
- **`update` naming**: resolved by the `update`→`refresh` rename (§5).
- **Undocumented / undiscoverable**: `oasbox` documented in README + AGENTS +
  workflow + the sandbox skill; single entry point for agents.
- **PM lock-in**: resolved by PM detection (§6) and PM-neutral `create` output (§5).

---

## 9. Testing & verification

- Unit/smoke tests per package (`packages/oasbox/test`,
  `packages/create-obsidian-arrow/test`, `packages/sandbox/test`).
- `oasbox generate` output must pass `oasbox validate` (stub-rot guard).
- Full `pnpm -r check` + build green across the workspace.
- Browser visual sweep of the sandbox (all routes render, surfaces correct,
  console clean) — same rig used in prior phases.

---

## 10. Decision record

| Decision | Rationale |
|---|---|
| `packages/*` monorepo | Conventional, unambiguous boundaries humans + agents recognize on sight |
| Two published packages | Single-purpose, contained; clean `npx <tool>` for any PM |
| Ephemeral `create` / pinned-local `oasbox` | Pin what runs constantly; fetch-latest what runs rarely |
| PM detection + `package.json` as source of truth | PM-agnostic without a reimplemented script runner or drift |
| `chrome` → `surface` | Removes collision with "sandbox chrome" |
| No `shell` verb; `kind`+`surface` auto-wrap | The wrapper is a function of metadata, applied automatically |
| No stub↔demo lockstep | Behavior lives in the CSS utility (one source); only a trivial skeleton is shared |
| `update` → `refresh` | "refresh" = fresh template files; "update" = genuine version updates |
| commander + chalk + `--json` | Real CLI ergonomics + machine-readable output for agents |
