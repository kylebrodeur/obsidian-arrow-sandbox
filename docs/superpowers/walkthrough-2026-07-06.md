# End-to-end walkthrough — obsidian-arrow-sandbox 0.6.x

A complete guided run-through of the toolchain as shipped in
`create-obsidian-arrow@0.6.1` and `oasbox@0.2.1`.

Covers: scaffolding a new project, exploring the sandbox, using `generate popover`,
and refreshing an older project to pick up the new framework primitives.

---

## 1. Scaffold a new project

```sh
npx create-obsidian-arrow create my-plugin
cd my-plugin
pnpm install
pnpm run pull-css   # auto-detects Obsidian.app on macOS
pnpm run dev
```

`pull-css` reads Obsidian's bundled `app.css` (the real token + class source) and
writes it to `public/app.css` so the sandbox runs against live Obsidian styling.
The dev server starts on `http://localhost:5173`.

---

## 2. Sandbox home

Opening `http://localhost:5173` shows the home screen with the **READY** status
(app.css loaded, tokens resolve).

<!-- screenshot: home screen showing READY status, Components/Views/Tokens/Classes links -->

---

## 3. Components index — 11 primitives out of the box

`/components` lists the 11 components that ship in the scaffold:

- `Controls / Toggle`
- `Empty State`, `Loading State`
- `Settings / SettingsPanel`
- **`Structural / Button`** — icon slots, default/cta/ghost/icon-only
- **`Structural / ItemRow`** — settings-density row with control slot
- **`Structural / ListItem`** — compact dense row for popover lists
- **`Structural / SearchField`** — filter input with optional nav button
- **`Structural / SectionLabel`** — uppercase group caption
- **`Structural / Popover`** — the shell in isolation, 5 static variants
- **`Popover / Picker`** — Button + Popover as an interactive pattern

All are marked `live` — storied, typechecked, and verified in-browser.

<!-- screenshot: /components index showing 11 live stories including Button, ListItem, Popover, Picker -->

---

## 4. Structural / Popover — the shell

`/components/popover` shows the `Popover` primitive in isolation: five static
inline variants demonstrating each body shape (list, filterable single,
filterable multi, grouped, single-action).

<!-- screenshot: Structural/Popover — 5 static inline variants, first active -->

---

## 5. Popover / Picker — interactive pattern

`/components/picker` shows the **Button + Popover** usage pattern. Three interactive
variants — click the trigger to open the popover, type to filter, pick or dismiss
with Esc/outside-click:

- **Filterable dropdown** — the shape behind a model picker
- **Toggle dropdown** — the shape behind a reasoning/thinking picker
- **List dropdown** — the shape behind a sessions menu

The description tells you to scaffold a wired version with:
```sh
oasbox generate popover <Name> [--variant list|filterable|grouped|action]
```

<!-- screenshot: Popover/Picker — filterable_dropdown variant with picker open, "Claude Opus 4.8" selected -->

The GIF below shows the full interaction — open, filter, select, dismiss:

![Popover interactive demo](../screenshots/walkthrough/popover-interactive-demo.gif)

---

## 6. `generate popover` — scaffold a wired component in seconds

Running `generate popover` creates a fully-wired `Button + Popover` component with
the correct Arrow patterns baked in — trigger element in a plain closure (not
`reactive()`), `e.target.closest("button")` to resolve it, and the shared
positioning/dismiss controller.

```sh
oasbox generate popover Picker
```

Output:
```
  src/components/Picker.ts
  stories/components/Picker.stories.ts
```

The generated `Picker.ts` is immediately usable and typechecks clean. The story
(`Popovers / Picker`) appears in the viewer on the next hot-reload.

**Key wiring in the generated component** (from `src/components/Picker.ts`):

```ts
export function Picker(): ArrowTemplate {
    const s = reactive({ open: false, query: "", selected: ITEMS[0] });
    // Trigger element is read imperatively — a reactive proxy would break the
    // DOM node. See docs/arrow-notes.md for why.
    let anchor: HTMLElement | null = null;

    return html`<span class="oas-inline-flex">
        ${Button({
            label: () => s.selected,
            trailingIcon: "chevron-down",
            variant: "ghost",
            onClick: (e) => {
                anchor = (e.target as HTMLElement).closest("button");
                s.open = !s.open;
            },
        })}
        ${Popover({
            isOpen: () => s.open,
            onDismiss: () => { s.open = false; },
            position: { mode: "anchor", anchor: () => anchor, placement: "bottom", align: "start" },
            // …variant body
        })}
    </span>`;
}
```

To use a different body shape:
```sh
oasbox generate popover SessionMenu --variant list
oasbox generate popover ModelPicker --variant filterable   # default
oasbox generate popover OptionsMenu --variant grouped
oasbox generate popover InfoPanel   --variant action
```

---

## 7. `refresh` — deliver primitives to an older project

Projects scaffolded before 0.6.0 don't have `Button`, `ListItem`, `SearchField`,
`SectionLabel`, or `Popover`. Run `refresh` to bring them in — no hand-copying:

```sh
npx create-obsidian-arrow refresh .
```

**What it does per file:**

| File state | Action |
|---|---|
| Missing | **Added** |
| Present, matches a shipped canonical hash | **Updated** to latest |
| Present, you've edited it | **Preserved** — printed so you can reconcile |
| `--force` flag | **Overwritten** regardless |

Example output on a 0.5.6 project:

```
Refreshed 50 managed file(s) in .:
  scripts/…  docs/…  tools/…  src/main.ts  src/utilities.css  test/…

Added 11 framework primitive file(s):
  src/components/Button/Button.css
  src/components/Button/Button.ts
  src/components/ListItem/ListItem.css
  src/components/ListItem/ListItem.ts
  src/components/SearchField/SearchField.css
  src/components/SearchField/SearchField.ts
  src/components/SectionLabel/SectionLabel.css
  src/components/SectionLabel/SectionLabel.ts
  src/components/Popover/Popover.css
  src/components/Popover/Popover.ts
  src/components/Popover/controller.ts

Framework primitives (Popover, Button, ListItem, …) are added if missing and
auto-updated only when your copy is unchanged from a shipped version; edited
ones are preserved (use --force to overwrite).
```

After refresh: `pnpm install && pnpm check` to verify everything is wired.

> If a newly-added primitive references an icon your `icons.ts` doesn't have yet
> (e.g. `chevron-left`, `more`) add that one entry — `icons.ts` is user-owned and
> never overwritten by refresh.

---

## 8. Arrow runtime notes

The `Popover` controller and the Arrow wiring baked into `generate popover` reflect
hard-won lessons. See [`docs/arrow-notes.md`](./arrow-notes.md) for the full
reference — especially:

- **No DOM nodes in `reactive()`** — proxy wraps the element and breaks positioning.
- **Always-mount floating elements + toggle `is-hidden`** — `nextTick` can fire
  before a conditionally-created element commits to the DOM.
- **`requestAnimationFrame` is paused in background tabs** — use `nextTick` for
  correctness-critical DOM work (positioning, dismiss wiring).
- **Drive open/close side-effects from a class getter** — a side-effect-only slot
  and standalone `watch` were observed not to re-subscribe reliably.

---

## Quick reference

```sh
# New project
npx create-obsidian-arrow create <dir>
cd <dir> && pnpm install && pnpm run pull-css && pnpm run dev

# Generate a wired popup
oasbox generate popover <Name> [--variant list|filterable|grouped|action]

# Other generators
oasbox generate component <Name> [--css]
oasbox generate view <Name> [--editor]

# Refresh an existing project (add/update primitives, refresh tooling)
npx create-obsidian-arrow refresh [dir]
npx create-obsidian-arrow refresh [dir] --force   # overwrite edited primitives
npx create-obsidian-arrow refresh [dir] --dry-run # preview changes

# Verify everything
pnpm check   # typecheck + CSS orphan/scope/import + tests
```
