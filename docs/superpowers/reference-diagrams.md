# Reference — Diagrams & Concepts


> See also: **[system-model.md](system-model.md)** — the what-we-have → what-we-are-going-for vocabulary map.
Consolidated diagrams and concept notes from the 2026-07-04 walkthrough. A visual
companion to the [spec](specs/2026-07-04-cli-monorepo-and-oasbox-design.md),
[plan](plans/2026-07-04-cli-monorepo-and-oasbox.md), and
[walkthrough](walkthrough-2026-07-04.md).

> **Legend:** ✅ CURRENT = shipped/implemented today · 🔶 PROPOSED = design decision not yet built (see the walkthrough's Findings/Decisions).

---

## 1. Monorepo layout ✅

```mermaid
flowchart TB
  subgraph ROOT["root — private pnpm workspace"]
    direction TB
    WS["pnpm-workspace.yaml<br/>packages/*"]
    subgraph PKGS["packages/"]
      SB["sandbox<br/>(private) — Arrow dev app"]
      COA["create-obsidian-arrow<br/>(published) — scaffolder + template/"]
      OB["oasbox<br/>(published) — in-project CLI"]
    end
    SK["skills/ (8, shared)"]
    DOCS["docs/ (workflow/prompts + superpowers)"]
  end
  SB -. "create:sync mirrors into" .-> COA
```

## 2. Two CLIs, two invocation models ✅

```mermaid
flowchart LR
  DEV(["you / an agent"])
  subgraph LIFE["create-obsidian-arrow — lifecycle (ephemeral: npx/bunx)"]
    C1["create &lt;dir&gt;"]
    C2["refresh [dir]"]
  end
  subgraph DAILY["oasbox — daily driver (pinned local devDep)"]
    O1["generate component/view/story"]
    O2["validate"]
    O3["test / dev"]
  end
  DEV --> LIFE
  DEV --> DAILY
  LIFE -. "scaffolds the project; oasbox then works inside it" .-> DAILY
```

## 3. Scaffold flow ✅

```mermaid
flowchart TB
  A["pnpm dlx / npx create-obsidian-arrow create &lt;dir&gt;"] --> B["fetch published package from npm"]
  B --> C["copy bundled template/ → &lt;dir&gt;"]
  C --> D["restore _gitignore → .gitignore"]
  D --> E["package.json name = &lt;dir&gt; basename"]
  E --> F["git init"]
  F --> G["print PM-neutral next steps"]
  G --> H["standalone project: oasbox devDep + biome + husky + docs"]
```

---

## 4. Obsidian's structure & terminology ✅ (this is Obsidian, not us)

```mermaid
flowchart TB
  W["Workspace"] --> L["WorkspaceLeaf<br/>(a pane / tab — the container)"]
  L --> V["View  (base class)"]
  V --> IV["ItemView<br/>← plugins subclass this for custom panels<br/>(mount via onOpen → contentEl)"]
  V --> MV["MarkdownView<br/>(built-in, edits .md files)"]
  MV --> SRC["source mode = the EDITOR (CodeMirror)<br/>(Live Preview = source mode + rendering)"]
  MV --> READ["reading mode = rendered preview"]
```

| You see | Obsidian calls it |
|---|---|
| The pane/tab that holds content | **`WorkspaceLeaf`** ("leaf") |
| Anything mounted in a leaf | a **`View`** (has a *view type* string) |
| A **custom plugin panel** (what you build) | an **`ItemView`** subclass |
| The **markdown editor** | **source mode** of **`MarkdownView`** (a CodeMirror `Editor`) |
| The rendered note | **reading mode** of `MarkdownView` |
| The 700px centering | the **"Readable line length"** setting (`--file-line-width`, `.is-readable-line-width`) |

**Key takeaway:** an *editor* is not its own view type — it's a **mode of `MarkdownView`**, which is a `View`. Everything in a leaf is a View. "Readable width" is a **presentation setting**, not a kind. (API terms recalled from the Obsidian API model; verify against the official API docs before baking into code.)

---

## 5. Story model — current vs proposed 🔶

```mermaid
flowchart TB
  subgraph NOW["✅ CURRENT — kind + surface (2 axes)"]
    direction TB
    N1["kind: component            (surface: n/a)"]
    N2["kind: view · surface: panel   ← reads doubled"]
    N3["kind: view · surface: editor"]
  end
  subgraph PROP["🔶 PROPOSED — Obsidian-grounded"]
    direction TB
    P1["kind: component      (primitive used inside a view)"]
    P2["kind: view           (custom ItemView, full-bleed default)"]
    P3["kind: view + readableWidth: true   (editor/reading look)"]
  end
```

- `surface` ("panel"|"editor") only applies to views (a component has no surface) → not orthogonal to `kind`.
- Obsidian-honest model: **`kind: "view" | "component"`** + a presentation flag **`readableWidth?: boolean`** on views (default `false` = full-bleed; `true` = the editor/reading 700px look via `oas-readable-width`). Drop `surface`; "editor" is a *view*, not a kind.
- **Status:** 🔶 proposed — currently the code ships `surface`. Change touches `stories.ts`/validation/discovery/routeToPage/client/oasbox-generate/docs; shipped in template → refactor + republish.

## 6. Component canvas — current vs proposed 🔶

```mermaid
flowchart LR
  subgraph NOWC["✅ CURRENT (component reuses pane-width sim)"]
    D1["details"] --- B1["~420px box<br/>(centered)"] --- X1["DEAD SPACE"]
  end
  subgraph WANTC["🔶 PROPOSED"]
    D2["details"] --- F1["canvas fills all remaining space"]
  end
```

- View canvas → stays pane-width-constrained ("Panel width" = Obsidian pane simulation). ✅ correct.
- Component canvas → should **fill remaining space** (a primitive isn't a pane). 🔶 proposed.

## 7. `oasbox generate` decision flow ✅ (behavior today, uses `surface`)

```mermaid
flowchart LR
  M["generate flags"] --> K{"kind ?"}
  K -- "component" --> C["src/components/… + story"]
  K -- "view" --> S{"--editor ?"}
  S -- "no" --> P["view · surface: panel (full-bleed)"]
  S -- "yes" --> E["view · surface: editor (oas-readable-width)"]
```
*(Under the proposed model this becomes: `--editor` → `kind:"view"` + `readableWidth:true`.)*
