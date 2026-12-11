# Spike: three ways to make a page interactive

Throwaway prototypes, built on 2026-12-11 to pick one approach. All three show the same lesson: [How a request travels](../../docs/00-foundations/01-how-a-request-travels.md). The step text is copied word for word from that page's "How it works". The labels on the diagram are short phrases from the same steps.

The idea came from [designed-to-scale.vercel.app](https://designed-to-scale.vercel.app/). Its deployed files show Vite, plain JavaScript drawing SVG, and each lesson stored as step data. It has no public repo or license, so nothing here is copied from it. The look and the code are our own.

## The three

| | A: lesson player | B: one HTML file | C: docs site |
|---|---|---|---|
| Folder | [a-vite-player/](a-vite-player/) | [b-single-html/](b-single-html/) | [c-starlight/](c-starlight/) |
| What you see | Step-through diagram with moving packets, a lesson list, and a link for every step | The same step-through diagram, one lesson | All 5 `.md` pages as a website: sidebar, search, dark mode, Mermaid diagrams |
| Add a lesson | Write one JSON file in `lessons/`. No code. | Copy the whole file and replace its data | Nothing: every `.md` page shows up |
| Fix a player bug | Once | In every lesson file | No player of its own |
| Tools needed | Node and Vite (14 npm packages) | None. Opens straight from disk. | Node, Astro and Starlight (295 npm packages) |
| Size of the result | 10 KB JavaScript, 4 KB CSS | One 18 KB file | 6.6 MB site (search index, Mermaid, fonts) |
| Step-through | Yes | Yes | Only by embedding A or B. In the docs column it is cramped. |
| Problems found | Brings npm into a Python repo | The player code is copied into every lesson | 21 links between pages and 3 links to code files break, because the site's paths differ from the repo's. Starlight is version 0.x: its sidebar config changed in 0.39 and broke the first build. |

B is A's player and lesson data pasted into one file, so A and B look the same. The difference is how much work each new lesson and each fix costs.

C uses Starlight, not Material for MkDocs: Material for MkDocs is in [maintenance mode](https://squidfunk.github.io/mkdocs-material/blog/) and gets no new features. Mermaid works through [astro-mermaid](https://www.npmjs.com/package/astro-mermaid).

## Run them

**A** (then open http://localhost:5173/#/how-a-request-travels/1):

```bash
cd spikes/interactive-lesson/a-vite-player && npm install && npm run dev
```

**B:** open [b-single-html/how-a-request-travels.html](b-single-html/how-a-request-travels.html) in a browser. `#3` at the end of the address opens step 3.

**C** (search works only on a built site; then open http://localhost:4321):

```bash
cd spikes/interactive-lesson/c-starlight && npm install && npm run build && npm run preview
```

`npm run build` first copies the repo's `.md` pages in, with [scripts/sync-docs.mjs](c-starlight/scripts/sync-docs.mjs).

In every lesson: `←` and `→` step, `R` replays, `Space` pauses. With "reduce motion" turned on in the system settings, packets stay still.

## How A works

- [lessons/how-a-request-travels.json](a-vite-player/lessons/how-a-request-travels.json) is the lesson: `nodes` (boxes and where they sit), `links` (lines between them) and `steps`.
- Each step has `title`, `text`, `add` (boxes that appear), `focus` (boxes outlined), `tags` (a label above a box) and `flows` (packets that travel a path of boxes, one after another, then repeat).
- [src/player.js](a-vite-player/src/player.js) draws any lesson like this as SVG. [src/main.js](a-vite-player/src/main.js) lists the lessons and keeps the step in the address, like `#/how-a-request-travels/5`.
