# Workflow

How to go from a fresh machine to building Obsidian plugin UI in the sandbox.

## Prerequisites (one-time, per machine)

- **Node ≥ 18** and **pnpm** — `corepack enable` (ships with Node) or `npm i -g pnpm`.
- **Obsidian desktop app installed** — required by `pull-css` to extract `app.css`.
  macOS is auto-detected; Windows/WSL needs an explicit path (see below).

## Spin up a sandbox

```sh
# 1. Scaffold from the published initializer (any one of these)
pnpm create obsidian-arrow my-ui        # or: npm create obsidian-arrow@latest my-ui
                                         # or: npx create-obsidian-arrow my-ui
cd my-ui

# 2. Install dependencies
pnpm install

# 3. Pull Obsidian's styling locally — REQUIRED before dev (needs Obsidian installed)
pnpm pull-css                            # macOS: auto-detects /Applications/Obsidian.app
                                         # else:  pnpm pull-css --path <obsidian.asar|app.css>
                                         #        or  OBSIDIAN_ASAR=<path> pnpm pull-css

# 4. Run it
pnpm dev                                 # open the printed URL — / is home, /components the story
                                         # viewer, /reference the token/class index
```

`public/app.css` is **git-ignored and never shipped** (it's Obsidian's proprietary
CSS), so step 3 must run on every fresh checkout, or the sandbox renders unstyled.

## Make your agent aware (optional)

From inside the scaffolded project:

```sh
pnpm skills:install          # interactive picker (TUI) on a terminal
pnpm skills:install --yes    # non-interactive — installs all skills from the published repo (agents/CI)
pnpm skills:update           # update an already-installed setup to the latest
```

Then point the agent at [`AGENTS.md`](../AGENTS.md), or brief a fresh agent with
[`docs/prompts/agent-setup.md`](prompts/agent-setup.md).

**Nested inside another repo?** Skills install scoped to the current folder (the
`skills` CLI is cwd-relative). To install them at the outer repo instead:
`pnpm skills:install --yes --project-dir=<outer-repo>` (or `--global`).

**Refresh an existing project's tooling** (scripts, docs, CI, viewer/router/sandbox
in `src/` — never `src/components/` or `stories/`):
`npx create-obsidian-arrow refresh` (add `--dry-run` to preview).

## Build → verify → port loop

```sh
# 1. Check /reference/classes in the running sandbox — does Obsidian have a class
#    for your pattern? Use it before writing custom CSS.
# 2. Generate components, views, and stories (using oasbox or the npm scripts):
oasbox generate view ChatView          # full-pane view → src/views/ChatView/ + stories/views/
oasbox generate component Composer     # reusable primitive → src/components/Composer/ + stories/components/
oasbox generate component ChatView/Widget  # view-specific sub-component (not promoted yet)
# Alternatively, the npm scripts delegate to oasbox:
<pm> run create:view ChatView
<pm> run create:component Composer
# 3. Iterate with HMR
<pm> run dev
#    /components          → index of all discovered stories
#    /components/my-thing → story for MyThing (kind: "component" → centered canvas)
#    /components/chat-view → story for ChatView (kind: "view" → full pane)
#    /reference           → live Obsidian token reference
#    /reference/classes   → curated class catalog with live previews
oasbox validate  # CSS check + scope + imports + typecheck
<pm> run ci               # biome + typecheck + tests + build before trusting it
```

Always confirm the actual render in the browser — Arrow's footguns and CSS scoping bugs
surface only at render time. **Close and reopen the tab** before each verification step
(do not rely on Vite's hot-module cache, which keeps CSS registered across SPA
navigation). Assert at least one computed CSS property per component, not just "console
clean." See [`AGENTS.md`](../AGENTS.md) for the full verification checklist.

For the complete story authoring workflow (`defineStories` API, variants, children,
status flag, DRY patterns) see the `obsidian-arrow-stories` skill.

**Port a component into a plugin:** copy the component file and `src/utilities.css`
(once, shared by all ports) into the plugin. Mount from `ItemView.onOpen()` via
`template(this.contentEl)`. If it uses `boundary()`/async, add
`@arrow-js/framework` and `import '@arrow-js/framework'`. Leave `tools/sandbox/*`
behind.

## Scaffold vs. clone

- **Scaffold** (`pnpm create obsidian-arrow`) when you want to **build plugin UI** —
  the normal use.
- **Clone** this repo (`kylebrodeur/obsidian-arrow-sandbox`) only to **change the
  sandbox or the initializer itself**, then `pnpm create:sync` and publish the
  `create-obsidian-arrow/` package (`cd create-obsidian-arrow && pnpm publish`).

## Troubleshooting

| Symptom | Fix |
|---|---|
| `pnpm dev` renders unstyled / `var(--…)` not resolving | Run `pnpm pull-css` (step 3). |
| `pull-css` can't find Obsidian | Pass `--path <obsidian.asar\|app.css>` or set `OBSIDIAN_ASAR` (Windows/WSL not auto-detected). |
| `Invalid HTML position` at render | An Arrow footgun — no HTML comments in templates; attribute expressions must be the whole value. See `AGENTS.md`. |
