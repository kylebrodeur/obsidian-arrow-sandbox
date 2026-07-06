# Roadmap

Single source of truth for all open items, planned work, and deferred decisions
in **obsidian-arrow-sandbox**. Updated at the end of each working session.

**Last updated:** 2026-07-06

---

## Publish

| # | Item | Notes |
|---|------|-------|
| P1 | Publish `create-obsidian-arrow@0.6.4` | Covers: Lucide icon system, header/footer margin, Tab/TabBar/TabbedView, icon migration in chrome, icons.ts added to LIBRARY. User runs `npm publish`. |
| P2 | Publish `oasbox@0.2.2` | Covers: "Popover / Name" title fix (was "Popovers"), action body copy improvement. Bump + publish after P1. |

---

## Active / next session

| # | Item | Category | Notes |
|---|------|----------|-------|
| A1 | Complete the e2e walkthrough screenshots | Doc | `docs/superpowers/walkthrough-2026-07-06.md` has 3 `<!-- screenshot: ... -->` placeholders. Capture: home (READY state), components index (all 14 components), Structural/Popover (5 static variants open). |
| A2 | Update walkthrough component count | Doc | Walkthrough says "11 components" — count is now 14 (Tab, TabBar, FilterInput added since). |

---

## Near-term features

| # | Item | Category | Notes |
|---|------|----------|-------|
| N1 | Custom icon authoring path | Feature | `icons.ts` docstring links to `lucide/CONTRIBUTING.md` but there is no `generate icon` command, no example custom icon, and no sandbox story for the custom pattern. When needed: add a custom icon entry to `ICON_MAP` (see maintenance skill), and optionally add a story entry. No new generator needed — the maintenance skill now documents the one-entry pattern. |
| N2 | `FilterInput` story group | Naming | Currently `Structural / FilterInput`. It is a composed SearchField+Popover. Options: leave in Structural (it IS a structural primitive), or move to `Popover / FilterInput` to co-locate with `Popover / Picker`. Decision: **leave as Structural** — the Structural group covers all primitives and composed components regardless of what they compose; the Popover group is for interactive Button+Popover usage patterns. Document this rule in the stories skill. |
| N3 | `TabbedView` stub content | Refactor | `status: "live"` with placeholder ItemRow rows. This is correct — "live" means port-ready, and the view IS a valid reference template. The stub content is intentional ("replace with your data"). Add a clarifying comment to the view. |
| N4 | Picker story group in generate output | Fixed | Was `"Popovers / Name"` (plural) — fixed to `"Popover / Name"` in oasbox 0.2.2 (this session). |

---

## Deferred decisions

| # | Item | Notes |
|---|------|-------|
| D1 | Cross-view imports | `system-model.md:97` — "Open choice: allow cross-view imports and lose per-view portability, or keep the current boundary." Current recommendation: no cross-view imports. No change planned. |
| D2 | `icons.ts` content-hash update delivery | `icons.ts` is now in LIBRARY. Because users extend it (adding entries), the hash always diverges after first customization — refresh preserves it. `--force` resets to shipped version. This is the intended behavior; no further mechanism needed. |
| D3 | `generate icon` command | If custom icon authoring becomes a common workflow, a `oasbox generate icon <Name>` command that scaffolds the Lucide-node array and adds it to `ICON_MAP` would be useful. Not needed now. |

---

## Component / primitive backlog

| # | Component | Status | Notes |
|---|-----------|--------|-------|
| C1 | `Popover` — Options menu / submenu variant | Not started | Grouped variant with a row that opens a nested Popover. Currently requires manual wiring. The Popover index (`docs/popover-consolidation-index.md`, now deleted) documented the pattern. |
| C2 | Session list row (rename / delete modes) | Not started | The vault-mind session popover has a three-mode row (normal / rename / delete-confirm). These are app-specific compositions on top of `Popover` + `ListItem` — not a generic primitive. Build in the plugin, not the sandbox. |
| C3 | `FilterInput` → extraction from ExampleView already done | Done | ExampleView now uses the `FilterInput` composed primitive. |
| C4 | `Picker` → `oasbox generate popover Picker` | Done | Generated component with wired Button+Popover. |

---

## Publish checklist (per release)

Before publishing `create-obsidian-arrow` or `oasbox`:

```sh
pnpm -r test                          # 97+ tests pass
pnpm -F obsidian-arrow-sandbox check  # CSS + scope + imports clean
node packages/create-obsidian-arrow/scripts/sync-template.mjs
# bump versions in package.json + template/package.json
npm publish /path/to/create-obsidian-arrow
npm publish /path/to/oasbox           # if oasbox changed
```

Current versions: `create-obsidian-arrow@0.6.3` → publish as `0.6.4` · `oasbox@0.2.1` → publish as `0.2.2`

---

## Completed (this session — 2026-07-06)

- Popover primitive system (shell + controller + 4 variants + stories)
- Button, ListItem, SearchField, SectionLabel, SectionLabel primitives
- FilterInput composed primitive (SearchField + autosuggest Popover)
- Tab + TabBar primitives, TabbedView reference view
- ExampleView: SearchField filter + autosuggest + Filters popover + row-actions
- Lucide icon system: replaced all emoji/Unicode; 89 icons + 8 Lucide Labs
- Icons reference page (/reference/icons): grid, search, size/color controls
- Header/footer margin + border (header spacing fix)
- `create-obsidian-arrow refresh` delivers framework primitives with content-hash update detection + `--force`
- `oasbox generate popover` command
- icons.ts added to LIBRARY (seeded if missing, preserved after user extension)
- Story-viewer chrome: back link, ItemRow variant list, Structural/Popover + Popover/Picker split
