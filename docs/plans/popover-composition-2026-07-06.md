# Popover — Locked Composition Hierarchy

> **Status:** LOCKED (2026-07-06). Executable plan — build in the order below.
> **Input:** [`docs/popover-consolidation-index.md`](../popover-consolidation-index.md)
> **Model:** [`docs/superpowers/system-model.md`](../superpowers/system-model.md) —
> Component = **primitive** (leaf, imports only utilities) | **composed** (built from components).

## Decisions locked

| # | Decision |
| --- | --- |
| API shape | **Popover knows its variants** — one `Popover` component, discriminated `variant` prop. Composed component built from primitives. |
| Row | New **`ListItem`** primitive (compact clickable row). Not `ItemRow` (that stays the `.setting-item` settings row). |
| Controller | **Anchor-rect model (B).** One general-purpose `controller.ts` positions off any trigger element's `getBoundingClientRect()` — `position:fixed`, clamped to the shell bounds, flips on overflow, repositions on scroll/resize. Modes: `anchor` (placement top/bottom/auto, align start/end) · `caret` · `inline`. Dismiss: click-outside · Escape. Works in **any location inside a shell** — no CSS anchor-wrapper required. |
| Button | Add a **`Button`** primitive with icon slots (leading icon · label · trailing icon · variants incl. icon-only). It is the popover trigger; **Button + Popover** is the reusable combo. |
| CSS | Sandbox prefix `oas-popover-*` / `oas-list-item` / `oas-search-field` / `oas-btn`, co-located `.css`. Ports 1:1; retires `vault-mind-popover-*`. |
| Build order | **Bottom-up.** Primitives (`Button`, `ListItem`, `SearchField`, `SectionLabel`) → controller → Popover. |

## Layer table

| Layer | Name | Kind | Composes | New/reuse |
| --- | --- | --- | --- | --- |
| 0 | `icons` | util | — | reuse |
| 0 | `Toggle` | primitive | icons/none | reuse |
| 0 | `EmptyState` | primitive | icons | reuse |
| 0 | `LoadingState` | primitive | none | reuse |
| 1 | `Button` | **primitive** | icons | **new** |
| 1 | `ListItem` | **primitive** | icons | **new** |
| 1 | `SearchField` | **primitive** | icons | **new** |
| 1 | `SectionLabel` | **primitive** | — | **new** |
| 2 | `controller` (`usePopover`) | module | — | **new** |
| 3 | `Popover` | **composed** | ListItem · SearchField · SectionLabel · Toggle · EmptyState · controller | **new** |

Rule checks: primitives import only utilities (icons), never each other. `Popover` is the
only component that imports other components. No sideways imports. `CheckMark`/`CaretIcon`
are **not** primitives — they are trailing glyphs rendered inside `ListItem` (single consumer).

## Exact interfaces

### `controller.ts` — positioning + dismiss (Layer 2, module)

```ts
export type PopoverPosition =
  | { mode: "anchor"; anchor: () => HTMLElement | null;           // positions off the trigger's rect
      placement?: "top" | "bottom" | "auto"; align?: "start" | "end" }
  | { mode: "caret"; point: () => { top: number; left: number } } // px, viewport coords (textarea caret)
  | { mode: "inline" };                                           // in-flow, no positioning

/** Place `el` (position:fixed) per `position`, clamped within `bounds` (default: viewport),
 *  flipping side when it would overflow. Call on open and on scroll/resize while open. */
export function placePopover(el: HTMLElement, position: PopoverPosition, bounds?: HTMLElement | null): void;

/** Wire click-outside + Escape → onDismiss. `ignore` = selectors whose clicks don't dismiss
 *  (e.g. the trigger button). Returns a teardown fn to call on close. */
export function bindDismiss(
  el: HTMLElement,
  onDismiss: () => void,
  opts?: { ignore?: string[] }
): () => void;

/** Measure the caret position inside a textarea via a ghost mirror div (for caret mode). */
export function caretPoint(textarea: HTMLTextAreaElement): { top: number; left: number };
```

### `Button` — button with icon slots (Layer 1, primitive)

```ts
export interface ButtonOptions {
  label?: ArrowExpression;                     // text; omit for icon-only
  icon?: string;                               // leading icon (icons.ts name)
  trailingIcon?: string;                       // trailing icon (e.g. "chevron-down" for a dropdown trigger)
  variant?: "default" | "cta" | "ghost" | "icon"; // icon = Obsidian .clickable-icon (icon-only)
  ariaLabel?: string;                          // required when icon-only
  disabled?: () => boolean;
  onClick: (e: Event) => void;
}
export function Button(options: ButtonOptions): ArrowTemplate;
```
Classes: Obsidian `.clickable-icon` (icon variant) / `.mod-cta` (cta); custom `.oas-btn`,
`.oas-btn-ghost` for the icon+label flex layout. The **ghost + trailingIcon caret** shape is the
picker/dropdown trigger (Model / Thinking); icon-only is the info/action trigger.

### `ListItem` — compact clickable row (Layer 1, primitive)

```ts
export interface ListItemOptions {
  label: ArrowExpression;                       // primary text
  description?: ArrowExpression;                // optional secondary line (e.g. command desc)
  selected?: () => boolean;                     // is-selected styling (getter tracks live)
  trailing?: "check" | "caret" | ArrowExpression; // multi-select tick · submenu chevron · custom
  onClick: (e: Event) => void;                  // Event, not MouseEvent (Arrow footgun #4)
}
export function ListItem(options: ListItemOptions): ArrowTemplate;
```
Classes: `.oas-list-item`, `.oas-list-item.is-selected`, `.oas-list-item-desc`,
`.oas-list-item-check`, `.oas-list-item-caret`.

### `SearchField` — filter input (Layer 1, primitive)

```ts
export interface SearchFieldOptions {
  value: () => string;
  onInput: (value: string) => void;
  placeholder?: string;
  nav?: { kind: "back" | "close"; onClick: () => void }; // optional leading ◂ / ×
  autofocus?: boolean;
}
export function SearchField(options: SearchFieldOptions): ArrowTemplate;
```
Classes: `.oas-search-field`, `.oas-search-field-nav`, `.oas-search-field-nav-btn`.

### `SectionLabel` — group caption (Layer 1, primitive)

```ts
export function SectionLabel(label: ArrowExpression): ArrowTemplate;
```
Class: `.oas-section-label`.

### `Popover` — shell + variants (Layer 3, composed)

```ts
export type PopoverVariant<T> =
  | { kind: "list"; items: () => T[]; key: (i: T) => string; label: (i: T) => ArrowExpression;
      description?: (i: T) => ArrowExpression; selected?: (i: T) => boolean;
      trailing?: "check" | "caret"; onSelect: (i: T) => void; emptyText?: string }
  | { kind: "filterable"; items: () => T[]; filter: () => string; onFilter: (q: string) => void;
      match?: (i: T, q: string) => boolean; key: (i: T) => string; label: (i: T) => ArrowExpression;
      description?: (i: T) => ArrowExpression; select?: "single" | "multi";
      selected?: (i: T) => boolean; onSelect: (i: T) => void; placeholder?: string;
      nav?: { kind: "back" | "close"; onClick: () => void }; emptyText?: string }
  | { kind: "grouped"; groups: () => { label: string; items: T[] }[]; key: (i: T) => string;
      label: (i: T) => ArrowExpression; selected?: (i: T) => boolean;
      trailing?: "check" | "caret"; onSelect: (i: T) => void }
  | { kind: "action"; body: ArrowExpression };   // info · toggle+levels · confirm

export interface PopoverOptions<T> {
  isOpen: () => boolean;                          // shell renders the box only when true
  onDismiss: () => void;                          // controller calls on click-outside / Esc
  position: PopoverPosition;
  header?: ArrowExpression;                        // optional uppercase header
  width?: string;                                  // e.g. "260px"; omit → size to content
  bounds?: () => HTMLElement | null;               // clamp container; default viewport
  rootClass?: string;
  variant: PopoverVariant<T>;
}
export function Popover<T>(options: PopoverOptions<T>): ArrowTemplate;
```
Classes: `.oas-popover`, `.oas-popover-header`, `.oas-popover-list`,
`.oas-popover--footer-up`, `.oas-popover--anchored-down`, `.oas-popover--caret`, `.oas-popover--inline`.

## Call mapping (source → new)

| Source popover | New composition |
| --- | --- |
| Model Picker `composer.ts:203` | `Popover({ position: footer-up, header:"Model", variant:{ kind:"filterable", select:"single" } })` |
| Tools Picker `composer.ts:363` | `Popover({ position: footer-up, header:"Tools", variant:{ kind:"filterable", select:"multi" } })` |
| Context Suggest `composer.ts:630` | `Popover({ position: caret, header:"Add Context", variant:{ kind:"filterable" } })` |
| Slash Suggest `composer.ts:676` | `Popover({ position: caret, header:"Commands", variant:{ kind:"filterable", description } })` |
| Info Popover `message-actions.ts:19` | `Popover({ position: anchored-down, header:"Info", variant:{ kind:"action", body } })` |
| Thinking Picker `composer.ts:277` | `Popover({ position: footer-up, header:"Reasoning", variant:{ kind:"action", body: Toggle + levels } })` |
| Options Menu `composer.ts:440` | `Popover({ variant:{ kind:"list", trailing:"caret" } })` + each row opens a **nested** `Popover` |
| Session List `session-list-popover.ts:232` | `Popover({ position: anchored-down, variant:{ kind:"list" } })`; rename/delete row modes stay a plugin-side `SessionRow` composed body |
| Model-seq dropdown `model-sequence-picker.ts:132` | `Popover({ position: anchored-down, variant:{ kind:"filterable" } })` (inline in settings) |

## File trees

```
src/components/
  Button/
    Button.ts          primitive
    Button.css
  ListItem/
    ListItem.ts        primitive
    ListItem.css
  SearchField/
    SearchField.ts     primitive
    SearchField.css
  SectionLabel/
    SectionLabel.ts    primitive
    SectionLabel.css
  Popover/
    Popover.ts         composed — variant dispatch
    controller.ts      module — anchor-rect positioning + dismiss
    Popover.css        oas-popover-* base + position variants

stories/components/
  Button.stories.ts         variants: default · cta · ghost · icon-only · with-leading-icon · dropdown-trigger (caret)
  ListItem.stories.ts       variants: plain · with-description · selected · trailing-check · trailing-caret
  SearchField.stories.ts    variants: plain · with-nav-back · with-nav-close
  SectionLabel.stories.ts   variants: default
  Popover.stories.ts        STATIC renders (each variant shown open): list · filterable-single ·
                            filterable-multi · grouped · single-action
                            + INTERACTIVE (Button trigger toggles open, mirrors real usage):
                              model-picker · thinking-picker · session-list
```

## Build order + verification

Build bottom-up; after each, cold-load the story (close+reopen the tab) and assert a computed
style — element count + console-clean is not proof (per AGENTS.md).

1. **`ListItem`** ✅ done — flex row; `.is-selected` → accent; `trailing:"check"` tick verified.
2. **`SearchField`** ✅ done — nav button 24×24 transparent (scoping beat Obsidian); input flex verified.
3. **`SectionLabel`** ✅ done — uppercase, weight 600, letter-spacing verified.
4. **`Button`** — scaffold; implement; story (default · cta · ghost · icon-only · leading-icon · dropdown-trigger).
   Verify: icon-only → `.clickable-icon`; ghost bg transparent; trailing caret renders; `.oas-btn` beats
   Obsidian's `button:not(.clickable-icon)` (assert computed `background-color`).
5. **`controller.ts`** — implement `placePopover` (anchor-rect, fixed, clamp/flip) / `bindDismiss` / `caretPoint`.
   Verify in a Popover story: anchor `bottom` opens below trigger; near viewport-bottom it flips above;
   Escape + outside-click dismiss; reposition on scroll.
6. **`Popover`** — implement variant dispatch composing the primitives + controller.
   - **Static stories:** each variant rendered open (list · filterable-single · filterable-multi · grouped · single-action).
   - **Interactive stories:** a `Button` trigger toggles the Popover open/closed, mirroring **model-picker**,
     **thinking-picker**, and **session-list** — click opens, click-outside/Esc closes, positioned off the button.
   Verify `.oas-popover` has `position:fixed` + `box-shadow`; open state tracks the button; dismiss works.

Console must be clean (no Arrow errors / `[viewer]` warnings). Run `pnpm check` (typecheck +
CSS orphan/scope/import + tests) after each primitive; `pnpm create:sync` before finishing.

## Notes / deferrals

- **Session rename/delete** row modes and **Options-menu submenu** wiring are app-specific
  compositions on top of the primitives — not part of the primitive set. The primitives cover
  the shell, list, item, search, and section; the plugin supplies the stateful bodies.
- `caretPoint` (textarea mirror) ships in the controller now (decision: unified controller handles
  all modes) but is only exercised by the caret story until the `@`/slash migration.
