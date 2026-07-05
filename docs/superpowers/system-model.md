# System Model & Vocabulary — what we have → what we're going for

A canonical map of our concepts against Obsidian's real vocabulary, plus the
target naming. Companion to the [diagrams reference](reference-diagrams.md) and
[walkthrough](walkthrough-2026-07-04.md).

> **Legend:** ✅ keep as-is · ✏️ rename/re-language · 🔶 behavior change (polish session). Obsidian API terms recalled from the API model — verify against the official docs before baking into code.
>
> **STATUS: MODEL LOCKED (2026-07-04).** These vocabulary/structure decisions are agreed. Implementation (the ✏️/🔶 items) is scheduled for the viewer/model-polish session.

## Two senses of "shared" (no overlap)
- **Shared by *import* → Component.** One implementation composed into many Views/components; change once, all consumers update.
- **Shared by *copy* → Template / Example.** A starting-point pattern you duplicate and then own — `ExampleView`, the shell demos (Panel / Editor / Structural-Card), and what `oasbox generate` emits. Editing the template does NOT change existing copies.

They're different axes: Components are the *import*-reuse mechanism; templates/examples are the *copy-to-start* mechanism. A View is neither — it's leaf-mounted and self-contained.


---

## The two layers

There are really **two layers**, and the confusion came from mixing their vocabularies:

1. **Obsidian runtime layer** — what your plugin *plugs into*. We should speak Obsidian's language here (`WorkspaceLeaf`, `View`, `ItemView`, `MarkdownView`).
2. **Our authoring layer** — how you *build* the UI that plugs in. This is our own vocabulary (**Component**, primitive vs composed) — Obsidian has no equivalent; it's just DOM to Obsidian.

```mermaid
flowchart TB
  subgraph OBS["① Obsidian runtime (their words)"]
    direction TB
    WL["WorkspaceLeaf (pane/tab)"] --> VIEW["View — mounted in a leaf"]
    VIEW --> ITEM["ItemView (custom plugin panels)"]
    VIEW --> MD["MarkdownView → source mode (editor) · reading mode"]
  end
  subgraph OURS["② Our authoring layer (our words)"]
    direction TB
    OURVIEW["a View = one custom ItemView we build<br/>(mount via template(contentEl) ≈ onOpen)"]
    COMP["Components live inside a View"]
    COMP --> COMP2["composed components → components → primitive components"]
    OURVIEW --> COMP
  end
  ITEM -. "we author" .-> OURVIEW
  MD -. "readableWidth mimics 'readable line length'" .-> OURVIEW
```

---

## Layer A — the View (adopt Obsidian's words)

A **View** is the leaf-mounted artifact you build — a custom **`ItemView`**. Its
"editor look" is not a separate type; it's the Obsidian **readable line length**
setting applied to a View. We mount via `template(container)`, the same call
`ItemView.onOpen()` makes into `contentEl`.

| Concept | We have now | Obsidian calls it | 🎯 Going for |
|---|---|---|---|
| Leaf-mounted artifact | `kind: "view"`, `src/views/<Name>/` | `WorkspaceLeaf` holds a **`View`**; custom = **`ItemView`** | ✅ keep **View** (`kind:"view"`); doc it as "a custom `ItemView`" |
| Full-bleed look | `surface: "panel"` | just a default View | ✏️ drop the label — it's the default View |
| Readable/editor look | `surface: "editor"` | **source mode of `MarkdownView`** + **"readable line length"** (`--file-line-width`) | 🔶 `readableWidth?: boolean` on a View (a setting, not a kind) |
| Mount | `template(container)` | `ItemView.onOpen()` → `contentEl` | ✅ keep; call out the analogy |

**Net:** delete `surface`; a View is either default (full-bleed) or
`readableWidth: true`. "Editor" is a *view rendered at readable width*, not a kind.

---

## Layer B — the Component (our words; Obsidian has none)

A **Component** is a reusable unit of UI that lives **inside a View**. Obsidian
has no "component" — to it, it's all elements. This is our abstraction.

```mermaid
flowchart TB
  V["View (ItemView)"] --> C1["composed component"]
  C1 --> C2["component"]
  C1 --> C3["component"]
  C2 --> P1["primitive component"]
  C3 --> P2["primitive component"]
  C3 --> P3["primitive component"]
```

**The distinction is by NATURE, not by usage:**
- **View = leaf-mounted.** Owns the Obsidian integration (the `ItemView`/`MarkdownView` shell, mount, config, native styling). You *mount* it. Named by role (`ChatView`).
- **Component = embedded.** No leaf integration; composed *into* a View (or another component). Named generically (`Toggle`, `Composer`).

**We never nest Views.** The moment something is *embedded in another view*, it is — by definition — a **Component**, not a View. So "a reusable thing used by two views" is a Component, not a shared View. There is no "promote a view" step.

| Concept | We have now | 🎯 Going for |
|---|---|---|
| Leaf-mounted, owns Obsidian fit | `kind: "view"`, `src/views/<Name>/` | ✅ keep **View** = a custom `ItemView` |
| Embedded reusable UI | `kind: "component"`, `src/components/<Name>/` | ✅ keep **Component** (lives in `src/components/` because it's reusable *by nature*) |
| Building-block | (informal) | ✏️ **primitive component** (leaf of the tree) |
| Built from others | (informal) | ✏️ **composed component** |
| Truly view-private helper | lives in `src/views/<View>/` | ✅ keep for locality; if it becomes shared it was a Component all along → `src/components/` (not a "rule", just "shared things go in the shared place") |
| Composition | components import components | ✅ keep — "composed → components → primitives" |

**View self-containment (the porting payoff):** a View's folder must not import another View's internals. You copy *one* View folder into a plugin as a self-contained `ItemView` with near-zero refactoring — cross-view imports would break that. Shared UI is therefore always a Component, never a cross-referenced View internal. *(Open choice: if we ever allow cross-view references instead, we trade away per-View portability — currently recommended NOT to.)*

---

## Layer C — the styling cascade (decision order)

What a Component's styling is allowed to draw from, in order. Everything above
"custom CSS" is preferred; custom CSS is the last resort.

```mermaid
flowchart TB
  A["1 · Obsidian classes + tokens<br/>.setting-item, .clickable-icon, var(--…)  (from app.css)"] --> B
  B["2 · Utility classes  oas-*  (src/utilities.css, portable)<br/>incl. structural oas-shell-* / oas-readable-width"] --> C
  C["3 · Component-scoped custom CSS<br/>co-located ComponentName.css, imported from ComponentName.ts"]
  D["(sandbox only) oasbox-*  — viewer chrome, NEVER ported"]
  E["(port time) project-scoped prefix<br/>port-css.mjs → cssPrefix, e.g. my-plugin-  (viewSubScope adds a View ancestor)"]
  C -. "at port" .-> E
```

| Layer | We have now | Ships to plugin? | 🎯 Going for |
|---|---|---|---|
| Obsidian classes + `var(--…)` tokens | from `app.css` | n/a (Obsidian's) | ✅ prefer first, must pull css. the class reference in the sandbox viewer should have all of the classes you can use, and could link to obsidian documentationn for full additional details as neded. |
| Utility classes `oas-*` | `src/utilities.css` (112) | ✅ (copy `utilities.css`) | ✅ keep — "utility classes" |
| Structural utilities | `oas-shell-*`, `oas-readable-width` | ✅ | ✅ keep |
| Component-scoped custom CSS | co-located `<Name>.css` | ✅ | ✅ keep — "component-scoped CSS" |
| Sandbox chrome | `oasbox-*` (`tools/sandbox`) | ❌ never | ✅ keep — "sandbox chrome" |
| Project-scoped-by-tools | `port-css.mjs` (`cssPrefix`, `viewSubScope`) | ✅ (prefixed output) | ✅ keep — "project-scoped (port-time)"; make it a first-class step |

---

## Naming decisions — the summary

- **Adopt Obsidian words** for the runtime/view layer in our docs, generators, and story metadata: **View** (= custom `ItemView`, mounted in a `WorkspaceLeaf`), and describe the "editor look" as **readable line length** (a `View` setting), never as a distinct kind.
- **Keep our words** for the authoring layer: **Component** (embedded), with **primitive** vs **composed** made explicit. Distinguish View (leaf-mounted) vs Component (embedded) by nature, not usage — no "promotion" step; Views stay self-contained (no cross-view imports) for portability.
- **Keep the CSS layer names**: Obsidian classes → utility (`oas-*`) → component-scoped custom CSS; `oasbox-*` = sandbox chrome (never ships); **project-scoped** = port-time prefix.
- **Story metadata target:** `kind: "view" | "component"` + `readableWidth?: boolean` (Views only). **Delete `surface`.**

## What changes (for the viewer/model-polish session)
- ✏️/🔶 `surface: "panel"|"editor"` → `readableWidth?: boolean` (Views only). [`stories.ts`, discovery, routeToPage, client wrapper, oasbox `generate view --editor`, docs/skills; shipped → republish]
- 🔶 `/components` index filters to `kind === "component"` (stop listing Views).
- 🔶 Component canvas fills remaining space (View canvas stays pane-width).
- ✏️ Docs/skills adopt View/ItemView/readable-line-length language; define View (leaf-mounted) vs Component (embedded) by nature; formalize primitive vs composed; drop the old usage-count "promotion rule". Keep the `check:imports` boundary (no cross-view imports) — it enforces View self-containment.
- ➕ Enhancement: resizable/collapsible sandbox chrome panels (separate from "Panel width").
