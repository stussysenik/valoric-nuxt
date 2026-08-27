# Valoric

Generative web builder. Type intent, get a live page.

## What it is

Valoric turns a sentence into a running web page. Type "a restaurant called Mario's with pizza pasta salad" and get a styled, editable page instantly.

The kernel is a typed intermediate representation (IR) that compiles human intent into a renderable document model. The web app is a Nuxt 3 frontend that renders the IR as a live, editable page.

## Monorepo structure

```
valoric/
├── apps/
│   └── web/              # Nuxt 3 frontend (port 8011)
│       ├── app.vue       # Main app shell: intent input + render
│       ├── components/
│       │   └── ValoricNode.vue  # Recursive IR renderer
│       ├── assets/
│       │   └── main.css  # Design system (Face Law: chrome is achromatic, dense)
│       ├── nuxt.config.ts
│       └── uno.config.ts # UnoCSS theme (ink/paper palette)
├── packages/
│   └── kernel/           # @valoric/kernel — shared typed substrate
│       └── src/
│           ├── ir.ts     # Intermediate representation types + constructors
│           ├── parser.ts # Human English intent → IR (App)
│           ├── render.ts # IR Style → CSS class string
│           └── runtime.ts # fold(App) → Rt (evaluator)
├── package.json          # Root workspace orchestrator
├── pnpm-workspace.yaml   # pnpm workspace definition
└── biome.json            # Shared linting/formatting
```

## Getting started

```bash
pnpm install
pnpm dev          # starts web app on http://localhost:8011
```

## Architecture

### The IR (Intermediate Representation)

The IR is the substrate. Every page is an `App`:

```ts
interface App {
  v: 0;
  cells: Cell[];      // typed state cells
  edges: EdgeData[];  // data flow edges (source → fn → destination)
  root: Node;         // root of the node tree
}
```

Nodes are a recursive tree: `NStack`, `NText`, `NButton`, `NInput`, `NEach`, `NImg`, `NGrid`, `NScreen`, `NCheckout`.

### The Parser

`parseIntent(input: string): App` — turns a sentence into a typed `App`. Detects archetype (restaurant, portfolio, shop, blog, saas, event, comic, fitness) and extracts name, tagline, items, contact info.

### The Runtime

`fold(app: App): Rt` — evaluates the app into a runtime snapshot with cell values and resolved slot data. Edges bind source values to destination nodes through functions (FIdStr, FUpper, FShowInt, FProject, FSort, FFilter, etc.).

### The Renderer

`ValoricNode.vue` recursively walks the node tree and renders each node kind as a Vue component. Style objects map to utility classes via `styleToClasses()`.

## Design principles

- **Face Law**: chrome is achromatic, dense. The UI is monochrome ink-on-paper.
- **One action, no prose**: the intent bar is the only control.
- **Typed substrate**: the IR catches structural errors before render.
- **Editable output**: every generated page can be edited in-place.

## Kernel API

```ts
import { parseIntent } from '@valoric/kernel/parser';
import { fold } from '@valoric/kernel/runtime';
import { styleToClasses } from '@valoric/kernel/render';
import { app, cell, text, stack, button, each, edge } from '@valoric/kernel/ir';
```

## TODO

- [ ] Brownfield URL ingest (snapshot DOM → fold to IR)
- [ ] Persistent storage (save/load apps)
- [ ] Custom archetype definitions
- [ ] Export to HTML/CSS
- [ ] Multi-page support
