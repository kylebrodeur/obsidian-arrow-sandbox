# Popover Consolidation Index — vault-mind

> **Source:** `pi-vault-mind/packages/obsidian/src/chat/arrow/*.ts` + `styles.css`
> **Purpose:** Index every overlay UI in the plugin and map it onto a single
> `Popover` primitive with four variants and one shared positioning + dismiss
> controller. This is the design foundation for building the primitives in the
> sandbox before porting them back into the plugin.

## TL;DR

- **15** overlay implementations found; **9** are genuine popover candidates.
- **4** parallel popover CSS systems exist today, each reinventing the same box,
  list, and dismiss logic.
- The composer already carries a **proto-primitive** (`.vault-mind-popover-*` base
  + shared builder functions + one dismiss handler) — this is ~80% of the target.
- Target: **one `Popover` primitive, four variants** — Basic list · Filterable ·
  Grouped · Single-action — with a **unified positioning + dismiss controller**
  used by all of them.

---

## 1. The finding

This is not greenfield. The composer (`composer.ts`) is already a mini design
system:

- A shared box class `.vault-mind-popover` + positional variants
  (`.vault-mind-footer-popover`, `.vault-mind-context-suggest`).
- Builder functions: `FooterPopover()`, `PopoverSearch()`, `PopoverSearchWithNav()`,
  `PopoverNavRow()`.
- A single `activePopover` state machine (`"" | model | thinking | tools | context
  | options | slash`) — only one open at a time.
- **One** dismiss path: a container click-handler + Escape key. No per-popover
  document listeners.

The **session popover** and **info popover** ignore all of this and reimplement
the box, the list, and (for the session popover) their own `document` listeners.

> **Consolidation = extract the composer base, then fold the outliers onto it.**

### Directive — unified positioning + dismiss

Positioning and dismiss must be **one shared system used by every variant**, not
per-popover. Today the logic lives in three places:

| Where | What it does |
| --- | --- |
| `composer.ts` `clampPopoverInComposer()` + container-click handler | Footer/caret popovers: clamp within composer, flip up/down, close on outside click + Esc |
| `session-list-popover.ts` own `document` mousedown + keydown listeners | Standalone open/close, click-outside, Esc, arrow-key nav |
| `composer.ts` `updateCaretPosition()` mirror-div math | Caret popovers: measure `@`/`/` caret x/y via a ghost textarea mirror |

The primitive owns **all three modes** behind one controller so a popover declares
only *where* it anchors and *that* it dismisses — never *how*.

---

## 2. Inventory

Verdict: **candidate** = folds cleanly · **partial** = core reusable, custom
behaviour stays · **exclude** = not a popover (modal / inline card / settings form).

| Component | Location | Current system | Verdict | Target variant |
| --- | --- | --- | --- | --- |
| Model Picker | `composer.ts:203` | composer base | candidate | filterable · single |
| Tools Picker | `composer.ts:363` | composer base | candidate | filterable · multi |
| Context Suggest (`@`) | `composer.ts:630` | composer base · caret | candidate | filterable · caret |
| Slash Suggest (`/`) | `composer.ts:676` | composer base · caret | candidate | filterable · caret |
| Info Popover | `message-actions.ts:19` | own inline | candidate | single-action |
| Thinking Picker | `composer.ts:277` | composer base | partial | single-action |
| Options Menu | `composer.ts:440` | composer base | partial | grouped · submenu |
| Session List | `session-list-popover.ts:232` | **standalone system** | partial | basic list |
| Model-seq dropdown | `model-sequence-picker.ts:132` | own | partial | filterable |
| Permission Select | `modals.ts:36` | Obsidian Modal | exclude | true modal |
| Permission Confirm | `modals.ts:137` | Obsidian Modal | exclude | true modal |
| Permission Input | `modals.ts:219` | Obsidian Modal | exclude | true modal |
| Permission Card | `message-feed.ts:82` | inline card | exclude | feed card |
| Tool Card | `message-feed.ts:31` | inline card | exclude | feed card |
| Model-seq picker | `model-sequence-picker.ts:31` | settings form | exclude | drag form |

---

## 3. The four variants

```mermaid
flowchart TD
    P["Popover<br/>(shell + unified controller)"]
    P --> V1["① Basic list<br/>header + plain clickable list"]
    P --> V2["② Filterable<br/>header + search + filtered list"]
    P --> V3["③ Grouped<br/>labelled sections / submenus"]
    P --> V4["④ Single-action<br/>info · toggle · confirm"]

    V1 --> S1["Session List"]
    V2 --> M1["Model Picker · single"]
    V2 --> M2["Tools Picker · multi"]
    V2 --> M3["Context / Slash · caret"]
    V2 --> M4["Model-seq dropdown"]
    V3 --> G1["Options Menu"]
    V4 --> A1["Info Popover"]
    V4 --> A2["Thinking Picker"]
    V4 --> A3["delete-confirm row"]
```

### ① Basic list

Header + a plain clickable list. No filter input. Selection highlights the active
row. **Folds in:** Session List (its core list), any short menu of rows.

### ② Filterable

Header + search input + reactive filtered list. Single- or multi-select
(checkmarks). Anchored or caret-tracked. **Folds in:** Model Picker (single), Tools
Picker (multi + checkmark), Context/Slash Suggest (caret), Model-seq dropdown.

### ③ Grouped

List broken into labelled sections, or rows that open a submenu (secondary popover)
beside the parent. **Folds in:** Options Menu (Model/Thinking/Tools →
secondary-popover), any provider-grouped model list.

### ④ Single-action

Header + one content block — read-only info, a toggle + choices, or a confirm. Not
a list. **Folds in:** Info Popover, Thinking Picker (toggle + level chips),
delete-confirm row.

---

## 4. Cross-cutting axes (props, not variants)

Any variant can take any value. The primitive owns these so a consumer configures,
never implements.

| Axis | Options |
| --- | --- |
| **Positioning** | `footer-up` · `anchored-down` · `caret-tracked` · `inline` |
| **Dismiss** | `click-outside` · `Escape` · viewport clamp + flip |
| **Selection** | `none` · `single` (is-selected) · `multi` (checkmark) |
| **Item mode** | `static` · `two-line` (name + desc) · `editable` (rename) · `confirm` |

---

## 5. The composer proto-primitive (reference)

### Shared base CSS (`styles.css:1655+`)

```
.vault-mind-popover              /* box: bg, border, radius, shadow, flex-col, overflow, z-index:1000 */
.vault-mind-footer-popover       /* variant: position:absolute; bottom:100%+12px; left:0; width:260px (opens UP) */
.vault-mind-context-suggest      /* variant: position:absolute; width:280px (caret-positioned) */
.vault-mind-options-menu         /* variant: overflow:visible (allows secondary popover to escape) */
.vault-mind-popover-header       /* uppercase label bar, secondary bg */
.vault-mind-popover-search       /* search row */
.vault-mind-popover-search-nav   /* search row + leading nav button */
.vault-mind-popover-nav-btn      /* ◂ back / × close, 24x24 */
.vault-mind-popover-list         /* scrollable, max-height:240px, custom scrollbar */
.vault-mind-popover-item         /* row: flex space-between, hover + .is-selected states */
.vault-mind-check-mark           /* multi-select checkbox (CSS ::after tick) */
.vault-mind-popover-anchor       /* position:relative wrapper (positioning parent) */
```

### Shared builder functions (`composer.ts`)

| Fn | Lines | Emits |
| --- | --- | --- |
| `FooterPopover(header, content, width)` | 128–136 | `.vault-mind-footer-popover.vault-mind-popover` + header + content |
| `PopoverSearch(placeholder, …)` | 138–152 | `.vault-mind-popover-search` + input |
| `PopoverSearchWithNav(…, isBack)` | 159–184 | search-nav row + `◂`/`×` nav-btn + input |
| `PopoverNavRow(isBack)` | 187–199 | nav-btn only (no input) — used by Thinking |

### State machine + helpers (`composer.ts`)

- `ComposerLocal.activePopover` (line 50): `"" | model | thinking | tools | context | options | slash`.
- `openPopover(cs, which)` (106–117): toggle, reset search fields, `nextTick(clamp)`.
- `closePopovers(cs)` (119–122): `activePopover = ""`, `menuOpen = false`.
- `clampPopoverInComposer()` (63–104): horizontal clamp ±8px, vertical flip
  (context opens down/flips up; footer opens up/flips down). Targets
  `.vault-mind-footer-popover, .vault-mind-context-suggest`.
- `clampSecondaryPopover()` (554–602): submenu placement (right if room, else
  above/below). Targets `.vault-mind-secondary-popover` in `.vault-mind-options-menu`.
- **Dismiss** (848–857): container click-handler excludes `.vault-mind-popover`,
  `.vault-mind-composer-footer-btn`, `.vault-mind-popover-anchor`; else
  `closePopovers`. Escape on textarea keydown (834–841).

---

## 6. Per-popover detail (candidates)

### Model Picker — `composer.ts:203–273` · filterable · single

- **Trigger:** `.vault-mind-composer-footer-btn` inside `.vault-mind-popover-anchor` → `openPopover(cs, "model")`.
- **Markup:** `FooterPopover("Model Selection")` → `PopoverSearchWithNav` (placeholder "Search models…") → `.vault-mind-popover-list` of `.vault-mind-popover-item` (`.is-selected` when `m.name === cs.model`).
- **State:** reads `cs.model`, `cs.modelSearch`, `data.models`; writes `cs.model`, `chatState.model`, closes on select.

### Tools Picker — `composer.ts:363–432` · filterable · multi

- **Trigger:** footer-btn → `openPopover(cs, "tools")`.
- **Markup:** `FooterPopover("Enable Tools")` → `PopoverSearchWithNav` (placeholder "Search tools…") → list of `.vault-mind-popover-item` each with trailing `.vault-mind-check-mark`; `.is-selected` when `cs.selectedTools.includes(tool)`.
- **State:** multi-select toggle add/remove into `cs.selectedTools`; stays open while toggling.

### Thinking Picker — `composer.ts:277–359` · single-action · **partial**

- **Trigger:** footer-btn → `openPopover(cs, "thinking")`.
- **Markup:** `FooterPopover("Reasoning", width 220)` → `PopoverNavRow` (no search) → `.vault-mind-thinking-toggle-row` with `.vault-mind-toggle-switch.is-on` → conditional `.vault-mind-thinking-levels` of `.vault-mind-thinking-level.is-active` (Standard / Advanced), only shown when enabled.
- **State:** `cs.thinkingEnabled`, `cs.thinkingLevel`; maps Off→off, Standard→medium, Advanced→high.
- **Custom bits:** the toggle switch + level chips (not list rows). Sandbox `Toggle` covers the switch.

### Tools/Model when collapsed → Options Menu — `composer.ts:440–548` · grouped · **partial**

- **Trigger:** responsive collapse → single "Options" button → `cs.menuOpen`.
- **Markup:** `.vault-mind-footer-popover.vault-mind-popover.vault-mind-options-menu` (width 180) with `.vault-mind-toolbar-row` rows (Model / Thinking / Tools) each ending in `.vault-mind-caret-icon.vault-mind-caret-right`; clicking a row opens a `.vault-mind-secondary-popover` holding the picker's *content* fn.
- **Custom bits:** two-tier nav; `menuOpen` decoupled from `activePopover` so switching submenus doesn't re-mount rows; `clampSecondaryPopover()` places the submenu.

### Context Suggest (`@`) — `composer.ts:630–669` · filterable · caret

- **Trigger:** typing `@` in textarea (`handleInput`); sets `activePopover = "context"`.
- **Position:** `updateCaretPosition()` mirrors the textarea into a ghost div + marker span to measure caret x/y → `cs.suggestTop/Left`; then `clampPopoverInComposer`.
- **Markup:** `.vault-mind-context-suggest.vault-mind-popover` (inline `top/left`) → header "Add Context" → list of file `.vault-mind-popover-item`.

### Slash Suggest (`/`) — `composer.ts:676–723` · filterable · caret

- Same caret mechanism; triggers only when `/` is the first char. Items are
  `.vault-mind-popover-item.vault-mind-command-item` with `<span>/name</span>` +
  `.vault-mind-command-desc`. On pick, inserts `/name ` and repositions the caret.

### Session List — `session-list-popover.ts:232–570` · basic list · **partial**

- **Type:** class-based (not a pure template fn). Container built via
  `parentEl.createDiv()`, positioned `top:100%+4px; right:0; width:320px`.
- **Trigger:** `open()`/`toggle()` from the chat header; adds `is-active` to anchor.
- **Markup:** `.vault-mind-session-popover` → `-header` (title + `-spinner`) → `-list[role=listbox]` → `SessionRow` items keyed by `session.path`.
- **`SessionRow`** has three modes: normal (`-name-row` + `-current-badge` + `-meta` + `-preview` + hover-reveal `-actions` with export/rename/delete), rename (`-rename-row` input + confirm/cancel), delete-confirm (`-delete-confirm` + confirm/cancel).
- **Own controller (to be replaced):** `document` mousedown click-outside, container keydown for Arrow/Enter/Escape (three-tier Esc: cancel rename → cancel delete → close), `scrollSelectedIntoView`, async `refreshSessions` with loading/empty/error states.
- **Fold:** basic-list variant + `editable`/`confirm` item modes; **drop its document listeners** in favour of the unified controller.

### Info Popover — `message-actions.ts:19–33` · single-action

- **Trigger:** info button in `.vault-mind-action-row`; reactive `ui.infoOpen` (also toggles `.is-popover-open` on the row).
- **Markup:** `.vault-mind-info-popover-inline` → `-title` + `-body` (`<p>` model / tokens / cost).
- **Fold:** simplest single-action; drop its bespoke `-inline` classes.

### Model-seq dropdown — `model-sequence-picker.ts:132–146` · filterable · **partial**

- Only the *suggestion dropdown* is popover-like: `.vault-mind-model-seq-suggestions[role=listbox]` of `.vault-mind-model-seq-suggestion` (name + provider), shown when `filtered().length > 0`. The surrounding drag-reorder list is a settings form (excluded).

---

## 7. Primitives to build

`new` = build · `reuse` = already in the sandbox.

```
Popover                    — shell + controller, 4 variants
├─ PopoverShell        new   box: bg/border/radius/shadow/flex  ← .vault-mind-popover
├─ usePopover          new   UNIFIED positioning + dismiss controller
│    └ footer-up · anchored-down · caret · inline · click-out · Esc · clamp/flip
├─ PopoverHeader       new   uppercase label  ← .vault-mind-popover-header
├─ PopoverSearch       new   input + optional back/close nav  ← -search / -search-nav
│    └ NavButton       new   ◂ / ×  ← .vault-mind-popover-nav-btn
├─ PopoverList         new   scroll container  ← .vault-mind-popover-list
├─ PopoverItem         new   row + trailing slot  ← .vault-mind-popover-item
│    ├ CheckMark       new   multi-select  ← .vault-mind-check-mark
│    ├ CaretIcon       new   submenu affordance  ← .vault-mind-caret-*
│    └ two-line        new   name + desc  ← .vault-mind-command-*
├─ SectionLabel        new   grouped-variant divider
├─ Toggle              reuse sandbox src/components/Toggle.ts
├─ ItemRow             reuse sandbox — dense settings-item rows
├─ EmptyState          reuse sandbox — empty / error body
└─ LoadingState        reuse sandbox — async spinner
```

---

## 8. Extract & migrate order

1. **Build** `PopoverShell` + `usePopover` controller (all four positioning modes,
   click-outside + Esc + clamp/flip).
2. **Prove** against the composer pickers (Model / Tools / Thinking / Context /
   Slash) — they already fit the base, so this validates the shell nearly verbatim.
3. **Options Menu** → grouped variant; submenu nesting becomes a variant prop.
4. **Session List** → basic-list variant; **drop its document listeners**, keep
   editable/confirm as item-modes.
5. **Info Popover** → single-action variant (simplest fold).

---

## 9. Excluded (why)

| Item | Reason |
| --- | --- |
| Permission Select / Confirm / Input (`modals.ts`) | Extend Obsidian's `Modal` — full-screen overlay with backdrop, different pattern. |
| Permission Card, Tool Card (`message-feed.ts`) | Inline cards fixed in the message feed, not floating overlays. |
| Model-seq picker (whole) | Settings drag-and-drop form; only its suggestion dropdown is popover-like. |

---

## 10. Next step

Per project convention, run the **`obsidian-arrow-composition`** skill before
designing the primitive + sub-components in the sandbox: it surveys the codebase,
confirms the file hierarchy, checks DRY/primitive reuse, and locks a hierarchy doc.
This index is its input.
