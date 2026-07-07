# Roadmap

Single source of truth for all open items, planned work, and deferred decisions
in **obsidian-arrow-sandbox**. Updated at the end of each working session.

**Last updated:** 2026-07-06

---

## Publish

| # | Item | Notes |
|---|------|-------|
| P1 | Publish `create-obsidian-arrow@0.6.4` | Covers: Lucide icon system, header/footer margin, Tab/TabBar/TabbedView, icon migration, icons.ts in LIBRARY. User runs `npm publish`. |
| P2 | Publish `oasbox@0.2.2` | Covers: "Popover / Name" title fix, action body copy improvement. Bump + publish after P1. |

---

## Active / next session

| # | Item | Notes |
|---|------|-------|
| A1 | Walkthrough screenshots | `docs/superpowers/walkthrough-2026-07-06.md` has 3 `<!-- screenshot: ... -->` placeholders. Capture: home (READY state), components index, Structural/Popover. |
| A2 | Update walkthrough component count | Walkthrough says "11 components" — sandbox now has 14 (Tab, TabBar, FilterInput added since). |

---

## Near-term

| # | Item | Notes |
|---|------|-------|
| N1 | Add story group-naming rule to stories skill | One sentence: `Structural /` = all primitives + composed components. `Popover /` = interactive Button+Popover usage patterns. `Controls /`, `Settings /`, `Editor /`, `Example /` for domain groups. Prevents agents from inventing new groups. |

---

## Deferred decisions

| # | Item | Notes |
|---|------|-------|
| D1 | Cross-view imports | `system-model.md:97` — "allow cross-view imports, losing per-view portability, or keep the current boundary." Current recommendation: no cross-view imports. No change planned. |
| D2 | `generate icon` command | If custom icon authoring becomes frequent, a `oasbox generate icon <Name>` command could scaffold the Lucide-node array and add it to `ICON_MAP`. Not needed now — the maintenance skill documents the manual one-entry pattern. |

---

## Publish checklist

```sh
pnpm -r test                          # 97+ tests pass
pnpm -F obsidian-arrow-sandbox check  # CSS + scope + imports clean
node packages/create-obsidian-arrow/scripts/sync-template.mjs
# bump versions in package.json + template/package.json
npm publish /path/to/create-obsidian-arrow
npm publish /path/to/oasbox           # if oasbox changed
```

Current: `create-obsidian-arrow@0.6.3` → **0.6.4** ready · `oasbox@0.2.1` → **0.2.2** ready

---

## Completed this session (2026-07-06)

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
