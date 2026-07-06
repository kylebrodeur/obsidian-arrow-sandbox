# AGENTS.md

Operating guide for AI agents working in **obsidian-arrow-sandbox** — a
client-only environment for prototyping [Arrow.js](https://arrow-js.com/) UI that
ports into an Obsidian plugin with near-zero refactoring.

## Docs map (start here)

This file is the hub — everything else is linked from here:

- [`docs/workflow.md`](docs/workflow.md) — fresh-machine → running workflow.
- [`skills/`](skills/) — installable domain skills (`pnpm skills:install`):
  - `obsidian-arrow-sandbox` — running the sandbox, CSS scoping, porting basics.
  - `obsidian-arrow-composition` — **run before designing any view area**: surveys codebase, shows file trees for confirmation, asks questions, checks DRY/primitive use, produces a locked hierarchy doc.
  - `obsidian-arrow-stories` — **component + story authoring workflow**: `defineStories` API, variants, children, status flag, DRY patterns, utilities.
  - `obsidian-arrow-css` — **CSS decision hierarchy**: Obsidian classes → oas-* utilities → custom CSS; token reference; specificity scoping; overrides via variables; auditing for excess CSS.
  - `arrow-js-obsidian-templates` — Arrow v1.0.6 template syntax + footguns.
  - `arrow-js-obsidian-patterns` — icons, CSS scoping, lifecycle, reactive state.
  - `arrow-js-obsidian-porting` — sandbox→plugin parity check (`component-hash`).
  - `obsidian-arrow-maintenance` — updating an existing project.
- [`docs/prompts/`](docs/prompts/) — copy-paste agent prompts: `agent-setup.md`
  (scaffold + orient) and `update-existing.md` (update tooling + skills, keep src).
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — source-repo and tool development (monorepo layout,
  `oasbox`/`create-obsidian-arrow` package dev, `pnpm create:sync`). **Project-level work
  does not require reading this.**

Design rationale (why `core`+`framework`, no SSR, how `app.css` is sourced) is
summarized in "What this is (and isn't)" below and in the README.

## What this is (and isn't)

- **Is:** a Vite + TypeScript sandbox. Components use `@arrow-js/core`
  (`reactive`, `html`, `component`, `watch`) + `@arrow-js/framework` (`boundary`),
  mounted with `template(container)` — the exact call an Obsidian
  `ItemView.onOpen()` makes. Styling comes entirely from Obsidian's real
  `app.css`, loaded under Obsidian body classes.
- **Isn't:** an SSR app. There is **no server and no hydration** — an Obsidian
  plugin renders only in the Electron renderer, so `@arrow-js/ssr` and
  `@arrow-js/hydrate` are intentionally absent. Do not add them.

## Run it

```sh
<pm> install
<pm> run pull-css   # macOS-only auto-detect; else --path <asar|css> / OBSIDIAN_ASAR=<path>
<pm> run dev        # Vite + HMR
```

(`<pm>` = `pnpm` / `npm` / `bun` — any package manager works.)

`public/app.css` is **git-ignored** (Obsidian's proprietary CSS — not
redistributed); run `pull-css` once before `dev`.

Install the skills (pulled from the published repo, not vendored):
`<pm> run skills:install --yes` (non-interactive, all skills) or `<pm> run skills:install`
(TUI); update with `<pm> run skills:update`. Scope
flags: `--agent <name>`, `--project-dir=<path>`, `--global`. **Nested inside
another repo?** Skills install cwd-relative — use `--project-dir=<outer-repo>` so
they land where an agent at the outer repo looks. To refresh an existing
project's tooling, run `npx create-obsidian-arrow refresh` (see the
obsidian-arrow-maintenance skill).

## oasbox — in-project CLI

`oasbox` is installed as a local devDependency by the scaffold. Run it via
`npx oasbox …`, `pnpm oasbox …`, or `bunx oasbox …` — works under any package manager.

### generate

```sh
oasbox generate component <Name> [--css]       # flat or Parent/Child (view-scoped)
oasbox generate view <Name> [--editor]         # --editor → readableWidth: true (readable line width)
oasbox generate popover <Name> [--variant list|filterable|grouped|action]  # fully-wired Button + Popover
oasbox generate story <Name> [--kind view|component]
```

`pnpm create:view <Name>` and `pnpm create:component <Name>` are convenience aliases
that delegate to `oasbox generate` — use whichever you prefer.

### validate & test

```sh
oasbox validate          # check:css + check:scope + check:imports + typecheck
oasbox validate --json   # machine-readable output
oasbox test              # pass-through to project test runner
oasbox dev               # pass-through to project dev server
```

## create-obsidian-arrow lifecycle

`create-obsidian-arrow` is the **project lifecycle** CLI — run it ephemerally (no
local install needed):

```sh
npx create-obsidian-arrow create <dir>            # scaffold a new project
npx create-obsidian-arrow refresh [dir]           # refresh managed tooling + deliver framework primitives
npx create-obsidian-arrow refresh [dir] --force   # also overwrite primitives you've edited
```

`refresh` (formerly `update`) pulls fresh managed files and **delivers the framework
primitives** (`Popover`, `Button`, `ListItem`, …) content-safely — adds missing ones,
auto-updates ones you haven't edited (canonical-hash detected), preserves ones you
have (`--force` to overwrite). `--dry-run` shows what would change without writing.
Genuine version bumps (skills, dependencies) are handled separately. Works with any
PM: `npx` / `pnpm dlx` / `bunx`.

## Arrow v1.0.6 footguns — READ BEFORE WRITING TEMPLATES

These are hard runtime errors, not style nits. They are encoded in CI
(`test/template-footguns.test.mjs`) where possible.

1. **No literal HTML comments inside `html\`\`` templates.** Arrow uses HTML
   comments as expression-slot markers; a literal `<!-- … -->` makes the slot
   count mismatch and throws `Invalid HTML position`. Use JS `//` comments
   *outside* the template literal.
2. **An attribute expression must be the *entire* value.** Good:
   `class="${() => '…'}"`. Broken: `class="static ${() => '…'}"` (partial values
   aren't registered as placeholders → throws). Build the full string in one
   expression.
3. **Reactive vs static.** `${data.x}` renders once at mount; `${() => data.x}`
   is tracked and updates only that slot. Forgetting the `() =>` is the #1
   "why isn't it updating" bug. Returning `false` from an attribute expression
   **removes** the attribute (vs `""` which keeps it empty).
4. **`@event` handlers must type the param `Event`, not a narrowed subtype.**
   `(e: MouseEvent) => …` fails to assign to Arrow's handler type (parameter
   contravariance) → `TS2345`. Use `(e: Event) => …` and narrow inside; no-arg
   handlers are fine. (Caught by `tsc`; footguns 1–2 are caught by
   `test/template-footguns.test.mjs`, which also flags this for inline handlers.)

Other conventions: property binding via `.prop` (`.checked="${() => …}"`),
events via `@event` (`@click="${fn}"`), keyed lists via
`html\`…\`.key(id)`, async sections via `component(asyncFn, { fallback })` wrapped
in `boundary()`.

Beyond templates, [`docs/arrow-notes.md`](docs/arrow-notes.md) collects **runtime**
gotchas for reactivity + imperative DOM / floating UI (no DOM nodes in `reactive()`;
always-mount floating elements + toggle `is-hidden`; `requestAnimationFrame` is paused
in background tabs — use `nextTick`; drive open/close side-effects from a class getter,
not `watch`). Read it before building popovers/menus/positioned UI.

## Conventions

- **Check `/reference/classes` first** — Obsidian has semantic classes for most patterns.
- **Use `oas-*` utilities second** (`src/utilities.css`) — flex, gap, padding, etc.
- **Custom CSS last** — co-locate as `ComponentName.css`, import it from `ComponentName.ts`.

### Commit messages

- **Never add AI/model attribution to commits.** No `Co-Authored-By` trailers, no
  "Generated with…" bylines, and no model names (Claude, Anthropic, Opus, Sonnet,
  Haiku, Fable, etc.) anywhere in the subject or body. Commits are authored under the
  human git identity only. This applies to prose in docs too — describe *what* was
  reviewed/done, not *which model* did it.

### Directory structure

- `src/views/<ViewName>/` — full-pane custom `ItemView` mounted in a `WorkspaceLeaf`. Named `*View.ts`. May have CSS, state.ts, and view-specific sub-components.
- `src/components/<ComponentName>/` — reusable embedded UI units (primitives or composed from other components). Folder when multiple files needed; flat `.ts` when single file. Shared by nature (not by usage count) — they live here so any View (or component) can import and compose them.
- **View-specific components** (only used by one view) live inside that view's folder.
- **Import boundary:** nothing inside `src/views/<View>/` is imported from outside that folder. Enforced by lint scripts:
  - `pnpm check:imports` — catches cross-view boundary violations
  - `pnpm check:css` — catches .css files with no importer (dead CSS)
  - `pnpm check:scope` — catches CSS ancestor selectors never applied in templates
- **Shared icons:** import from `src/components/icons.ts` — do not declare local ICON_MAP copies.

### Stories

- `stories/views/` — stories for Views (`kind: "view"`)
- `stories/components/` — stories for Components (`kind: "component"`)
- Mirror the `src/` structure. `kind` auto-detected from path; set explicitly to override.
- `kind` — specifies story type (`"view"` or `"component"`). A View is a custom `ItemView` mounted in a `WorkspaceLeaf`; a Component is embedded UI that lives inside a View (or another component).
- `readableWidth?: boolean` (Views only; default `false`) — whether the View should render at readable line width (Obsidian's `--file-line-width` setting). `true` mimics the layout of source mode in `MarkdownView`. Scaffold with `pnpm create:view <Name> --editor` — it wraps the body in the portable `oas-readable-width` utility (ports 1:1) and sets the flag; the flag only widens the sandbox pane so the centering shows. Use that utility — don't write your own `max-width: var(--file-line-width)` container.
- `decorator?: (content: ArrowExpression) => ArrowExpression` — wraps the rendered variant in ancestor context when a component requires a parent class to render correctly.
- Scaffold: `pnpm create:view <Name>` (add `--editor` for readable line width) / `pnpm create:component <Name>`

### Composition analysis (extracting shared primitives)

When multiple views share a pattern, extract a primitive — but do it in this order:

1. **Survey all implementations first** — read every view before designing the primitive.
2. **Map shared shapes at the template level** — find the repeated HTML structure, not just the props.
3. **Let the primitive emerge from actual shared code** — don't design a generic API upfront.
4. **Extract and migrate simultaneously** — the primitive + its consumers must be shorter than the originals. If they aren't, the abstraction hasn't paid for itself.

## CSS scoping

- Use Obsidian's own classes (`.setting-item`, `.clickable-icon`,
  `.workspace-leaf`, `.vertical-tab-*`) and `var(--…)` tokens **first**. Add
  custom CSS only where Obsidian has no class.
- Scope any custom rule under a container class + element type (e.g.
  `.oas-frame button.oas-theme-toggle`) so it beats Obsidian's global
  `button:not(.clickable-icon)` rule and never leaks. Sandbox-only chrome lives
  in `tools/sandbox/sandbox.css`; component styling stays on Obsidian classes.

## Verify before claiming done

```sh
<pm> run typecheck    # tsc --noEmit
<pm> run test         # node:test
<pm> run lint         # biome
<pm> run check        # all of the above + CSS orphan + import boundary + scope checks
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

## Porting a component into the plugin

Components are framework-light and use only Obsidian classes/tokens, so porting
is mechanical: copy the component file into the plugin's view directory and
mount it from `ItemView.onOpen()` via `template(this.contentEl)`. If it uses
`boundary()`/async components, add `@arrow-js/framework` to the plugin and the
`import '@arrow-js/framework'` side-effect import. Strip any sandbox chrome
(`tools/sandbox/*`) — that stays here.

**Bring `src/utilities.css` along.** Components may use `oas-`-prefixed utility
classes (flex, gap, padding, typography, border — all built on Obsidian's token
scale). Copy `src/utilities.css` once into the plugin's styles directory and
import it there. The `oas-` prefix guarantees no conflict with Obsidian selectors.
Re-copy when the sandbox file changes (the porting-parity skill covers this).
