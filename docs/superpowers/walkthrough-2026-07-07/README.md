# Walkthrough — 2026-07-07

Post-publish e2e walkthrough for `create-obsidian-arrow@0.6.4` + `oasbox@0.2.2`.
All screenshots captured against a live dev server (`pnpm dev`) with real Obsidian `app.css`.

---

## Environment

| Item | Value |
|------|-------|
| Sandbox version | `obsidian-arrow-sandbox@0.1.0` |
| create-obsidian-arrow | `0.6.4` (just published) |
| oasbox | `0.2.2` (just published) |
| Viewport | 1280 × 860 |
| Theme | `theme-dark` |
| app.css | loaded — tokens resolve (READY) |

---

## 01 — Home

![Home](01-home.png)

Sandbox home page in READY state. `app.css` loaded, tokens resolve. Links to Components, Views, and the three reference pages (Tokens, Classes, Icons).

---

## 02 — Components index

![Components index](02-components-index.png)

15 component stories across Structural, Popover, Controls, Settings, and Example groups. Each row links to the story detail page.

---

## 03 — Views index

![Views index](03-views-index.png)

5 view stories: Default, TabbedView, Readable-Width, DiffViewer, ExampleView.

---

## 04 — Button

![Button](04-button.png)

`Structural / Button` — primary, secondary, ghost, and danger variants with optional icon slots. Used as the trigger in all Popover / Picker patterns.

---

## 05 — ListItem

![ListItem](05-list-item.png)

`Structural / ListItem` — leaf primitive used inside every Popover body variant (list rows, filterable rows, grouped sections).

---

## 06 — ItemRow

![ItemRow](06-item-row.png)

`Structural / ItemRow` — title + subtitle two-line row with optional leading icon, trailing icon, and actions slot. Used in ExampleView and as the story-viewer variant list.

---

## 07 — SearchField

![SearchField](07-search-field.png)

`Structural / SearchField` — controlled text input with clear button and search icon. Used standalone and as the filter input inside `FilterInput`.

---

## 08 — FilterInput

![FilterInput](08-filter-input.png)

`Structural / FilterInput` — SearchField + autosuggest Popover. Anchor captured on first input; popover positioned below via the unified controller (anchor-rect model, viewport clamp + flip).

---

## 09 — Popover (structural)

![Popover structural](09-popover-structural.png)

`Structural / Popover` — the static shell with all four variant bodies rendered inline: List, Filterable single, Filterable multi, Grouped, Single action. One positioning + dismiss controller shared across all variants. Always-mounted with `is-hidden` toggle.

---

## 10 — Popover / Picker (interactive)

![Popover picker](10-popover-picker.png)

`Popover / Picker` — Button + Popover interactive patterns. Three variants: filterable dropdown, toggle dropdown (thinking/effort chips), list dropdown (sessions menu shape).

---

## 11 — Tab

![Tab](11-tab.png)

`Structural / Tab` — individual tab button. `align-self: stretch` fills the inset header height; top-corner border-radius; 80 ms hover transition.

---

## 12 — TabBar

![TabBar](12-tab-bar.png)

`Structural / TabBar` — renders a row of `Tab` components from a config array. Manages active index reactively. Used in TabbedView header.

---

## 13 — SectionLabel

![SectionLabel](13-section-label.png)

`Structural / SectionLabel` — uppercase label with optional count badge. Used as group headers inside Grouped popover variant and Settings panels.

---

## 14 — EmptyState

![EmptyState](14-empty-state.png)

`Structural / EmptyState` — icon + heading + body copy placeholder. Shown in ExampleView `empty` variant and wherever a list has no items.

---

## 15 — Toggle

![Toggle](15-toggle.png)

`Controls / Toggle` — standard Obsidian-style checkbox toggle. Reactive checked state, change handler.

---

## 16 — LoadingState

![LoadingState](16-loading-state.png)

`Structural / LoadingState` — spinner + message. Used as the `boundary()` fallback while async components resolve.

---

## 17 — SettingsPanel

![SettingsPanel](17-settings-panel.png)

`Settings / SettingsPanel` — `setting-item` rows with labels, descriptions, and control slots. Uses Obsidian's own `.setting-item` class hierarchy.

---

## 18 — ExampleView

![ExampleView](18-example-view.png)

`Example / ExampleView` — reference shell for a new view. Header with sort dropdown + Filters button, FilterInput with autosuggest, ItemRow list, quick-add footer. Demonstrates the full `oas-shell-*` layout system.

---

## 19 — TabbedView

![TabbedView](19-tabbed-view.png)

`Views / TabbedView` — TabBar in the inset header; three always-mounted panels toggled by `is-hidden`. Demonstrates the always-mount pattern for tab bodies (no remount on switch).

---

## 20 — DiffViewer

![DiffViewer](20-diff-viewer.png)

`Editor / DiffViewer` — CM6 MergeView side-by-side diff. Full-bleed fill canvas, readable line width, scrolls independently per side.

---

## 21 — Tokens reference

![Tokens](21-tokens.png)

`/reference` — searchable CSS custom property catalog. Click any token to copy its name or preview value in the canvas.

---

## 22 — Classes reference

![Classes](22-classes.png)

`/reference/classes` — Obsidian semantic class catalog. Rendered live against `app.css` so the preview reflects the actual plugin environment.

---

## 23 — Icons reference

![Icons](23-icons.png)

`/reference/icons` — 89 Lucide icons (+ 8 Lucide Labs). Filter by name, click to select, adjust size and color in the preview canvas. All icons use `icon("name")` via `.innerHTML` property binding with static Lucide node data.

---

## Interactive demo

![Interactive demo](interactive-demo-2026-07-07.gif)

Demonstrates:
1. **Popover / Picker — filterable dropdown**: open, type "sonnet" to filter, select "Claude Sonnet 4.6" — button label updates, popover closes.
2. **ExampleView — filter autosuggest**: type "th" in the filter field, autosuggest popover appears with matching item names.
3. **ExampleView — row actions**: click `...` on a row, list popover opens with Rename / Duplicate / Delete actions.

---

## Pass / Fail summary

| Area | Result | Notes |
|------|--------|-------|
| Home READY state | Pass | app.css loads, tokens resolve |
| Components index (15 stories) | Pass | All groups render |
| Views index (5 stories) | Pass | |
| Button variants | Pass | |
| ListItem | Pass | |
| ItemRow | Pass | |
| SearchField | Pass | |
| FilterInput + autosuggest | Pass | Anchor captured on input, popover positions correctly |
| Popover structural (4 variants) | Pass | All variants inline |
| Popover / Picker (interactive) | Pass | Filter, select, dismiss all work |
| Tab / TabBar | Pass | Stretch fill, active state |
| SectionLabel | Pass | |
| EmptyState | Pass | |
| Toggle | Pass | |
| LoadingState | Pass | |
| SettingsPanel | Pass | |
| ExampleView | Pass | Filter, sort, row actions, quick add all present |
| TabbedView | Pass | Always-mount panel switch |
| DiffViewer | Pass | Full-bleed, CM6 merge view |
| Tokens reference | Pass | |
| Classes reference | Pass | |
| Icons reference (89 icons) | Pass | Lucide icons render via .innerHTML binding |
| Lucide icon system (toolbar/sidebar/chrome) | Pass | No emoji/Unicode placeholders anywhere |
| Header/footer margin spacing | Pass | `var(--size-4-3)` margin applied |
| CSS orphan check | Pass | 0 orphaned CSS files |
| Import boundary check | Pass | 0 cross-view violations |
| CSS scope check | Pass | 23 ancestor classes verified |
| Typecheck | Pass | 0 errors |
| Tests | Pass | 50/50 |
