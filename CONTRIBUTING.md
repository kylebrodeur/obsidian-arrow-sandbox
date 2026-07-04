# CONTRIBUTING

This is a pnpm-workspace monorepo containing the Arrow UI sandbox, the `create-obsidian-arrow` scaffolder, and the `oasbox` in-project CLI.

## Monorepo layout

```
root/
├── pnpm-workspace.yaml          (workspace config)
├── packages/
│   ├── sandbox/                 (Arrow dev app, mirrored into scaffold)
│   ├── create-obsidian-arrow/   (ephemeral scaffolder + template)
│   └── oasbox/                  (in-project CLI, local devDependency)
└── docs/superpowers/            (design specs & architecture docs)
```

## Development workflow

**Install at root:**
```bash
pnpm install
```

This links all packages, so `oasbox` runs against live sandbox source during development.

**Run checks & builds across the workspace:**
```bash
pnpm -r check      # typecheck + lint + tests (all packages)
pnpm -r build      # build all packages
pnpm -F oasbox dev # dev mode for one package (-F flag filters)
```

## Publishing & synchronization

Before publishing either CLI, sync the sandbox into the template:

```bash
pnpm create:sync
```

This mirrors `packages/sandbox/src`, `docs/`, and `stories/` into `create-obsidian-arrow/template/`. The `prepack` hook runs this automatically, but run it manually during development to verify.

## The two CLIs

**`create-obsidian-arrow`** — scaffolds new projects, published to npm.
- Consumed via `npx create-obsidian-arrow create <dir>`
- Bundles the entire template and runs once ephemerally
- Has its own versioning; published independently

**`oasbox`** — the daily-driver generator, installed as a local devDependency into scaffolds.
- Pinned to a specific version in each scaffold (reproducible)
- Runs via `pnpm oasbox …` / `npx oasbox …` / `bunx oasbox …`
- Commands: `generate component/view/story`, `validate` (runs check:css/scope/imports + typecheck), `test`, `dev`
- Has its own versioning; published independently

## Where to find things

- **Design spec & architecture:** `docs/superpowers/` (not shipped into scaffolds)
- **Skills:** `skills/` (installed separately by consumers)
- **Shipped docs:** `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/workflow.md`, `docs/prompts/*` — these are project-focused and copied into the template, NOT workspace-focused

## Monorepo-only tasks

- Updating `packages/sandbox/src` → run `pnpm create:sync` before publishing
- Updating `oasbox` or `create-obsidian-arrow` → bump versions independently, CI/CD handles publishing
- Verifying bin symlinks → `ls -la packages/oasbox/bin/` (should link to dist during dev)
