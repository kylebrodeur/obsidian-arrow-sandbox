# Roadmap

Single source of truth for all open items, planned work, and deferred decisions
in **obsidian-arrow-sandbox**. Updated at the end of each working session.

**Last updated:** 2026-07-09

---

## Publish

| # | Item | Notes |
|---|------|-------|
| ~~P1~~ | ~~Publish `create-obsidian-arrow@0.6.4`~~ | ✅ Shipped — covers Lucide icon system, header/footer margin, Tab/TabBar/TabbedView, icon migration, icons.ts in LIBRARY, plus full dep bump to latest (Biome 2.5.3, TypeScript 7.0.2, Commander 15, Vite 8.1.4, lucide 1.24, @types/node 26, lint-staged 17). |
| ~~P2~~ | ~~Publish `oasbox@0.2.2`~~ | ✅ Shipped — 0.2.2 covered "Popover / Name" title fix + action body copy. 0.2.3 republished with Commander 15 bump. |

---

## Active / next session

| # | Item | Notes |
|---|------|-------|
| — | *(none)* | All open items shipped. Next work is the pi-vault-mind UX/UI build. |

---

## Near-term

| # | Item | Notes |
|---|------|-------|
| ~~N1~~ | ~~Add story group-naming rule to stories skill~~ | ✅ Shipped — `Structural /` = all primitives + composed components. `Popover /` = interactive Button+Popover usage patterns. `Controls /`, `Settings /`, `Editor /`, `Example /` for domain groups. |

---

## Deferred decisions

| # | Item | Notes |
|---|------|-------|
| D1 | Cross-view imports | `system-model.md:97` — "allow cross-view imports, losing per-view portability, or keep the current boundary." Current recommendation: no cross-view imports. No change planned. |
| D2 | `generate icon` command | If custom icon authoring becomes frequent, a `oasbox generate icon <Name>` command could scaffold the Lucide-node array and add it to `ICON_MAP`. Not needed now — the maintenance skill documents the manual one-entry pattern. |

---

## Publish checklist

```sh
pnpm -r test                          # 97 tests pass (50 sandbox + 10 create-oa + 37 oasbox)
pnpm -F obsidian-arrow-sandbox check  # CSS + scope + imports clean
node packages/create-obsidian-arrow/scripts/sync-template.mjs
# bump versions in package.json + template/package.json (sync-template handles template)
npm publish packages/create-obsidian-arrow
npm publish packages/oasbox           # if oasbox changed
```

Current: `create-obsidian-arrow@0.6.4` published · `oasbox@0.2.3` published

---

## Completed this session (2026-07-09)

- Full dependency bump to latest across all workspace packages:
  - Biome 1.9.4 → **2.5.3** (config schema migrated via `biome migrate`; 40 files auto-fixed for import sorting)
  - TypeScript 5.9.3 → **7.0.2** (typecheck passes clean)
  - Commander 12.1.0 → **15.0.0** (both CLIs verified working)
  - Vite 8.1.0 → 8.1.4, lucide 1.23 → 1.24, @codemirror/state 6.7.0 → 6.7.1, @codemirror/view 6.43.4 → 6.43.6
  - @types/node 22 → 26, lint-staged 15 → 17, husky 9.1.6 → 9.1.7
- Template `package.json` + `biome.json` regenerated via `pnpm create:sync` (synced from bumped sandbox deps)
- Published `create-obsidian-arrow@0.6.4` to npm (was stuck at 0.6.2 on registry)
- Published `oasbox@0.2.3` to npm (commander 15 bump)
- All 24 unpushed commits pushed to `origin/main`
- GitHub release created for 0.6.4
- 97 tests pass, typecheck clean, biome check clean (exit 0), build clean

---

## Completed (2026-07-06)

- Popover primitive: shell + unified controller (anchor-rect, caret, inline) + 4 variants
- Structural primitives: Button, ListItem, SearchField, SectionLabel, Tab, TabBar
- Composed primitives: FilterInput (SearchField + autosuggest Popover)
- Reference views: TabbedView (TabBar in header, always-mounted panels)
- ExampleView: SearchField filter + autosuggest Popover + Filters button + row-actions Popover
- Lucide icon system: all emoji/Unicode replaced; 89 icons + 8 Lucide Labs; Icons reference page
- Header/footer margin (shell view spacing fix)
- `refresh` delivers framework primitives with content-hash update detection + `--force`
- `generate popover <Name> [--variant]` command in oasbox
- icons.ts added to LIBRARY (seeded if missing, preserved after user extends)
- Story-viewer chrome: back link, ItemRow variant list, Structural/Popover + Popover/Picker split
- Popover/Picker split: static shell variants in Structural/Popover; interactive Button+Popover in Popover/Picker
- Walkthrough 2026-07-07: 23 screenshots + interactive GIF captured against live dev server

---

## Completed (2026-07-07)

- e2e walkthrough published: `docs/superpowers/walkthrough-2026-07-07/` with 23 screenshots + interactive GIF
- Story group-naming rule added to stories skill (N1)