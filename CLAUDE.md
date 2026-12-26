# Rules for agents working on this repo

Goal: low cognitive load. Short pages, one idea at a time, real code behind every concept.

**Start of a session:** read `docs/HANDOFF.md` (goal, current state, next steps).

**End of every turn that changes anything:** update `docs/HANDOFF.md` so a fresh session (any tool) can continue from it alone: the goal, what is done, what is in progress, what is next, and what is waiting on the owner. Also update every other doc the change touches (`README.md`, `llms.txt`, `CONTEXT.md`, the spec, the Foodpanda build log), so no Markdown file is out of date.

**Scope:** do only what the owner has approved. Never start the next milestone until the owner says so.

- **Sources:** only primary or authoritative ones, in this order: RFCs/specs → official docs → canonical author sites → vendor explainers (cross-check only). Never write from memory. The owner's Google Doc is a topic list, not a source.
- **Per topic:**
  1. Research into `docs/research/<topic>.md`, every claim cited.
  2. Send the owner a short concept brief and wait (foundations pages).
  3. Write the page from `docs/_template.md`.
  4. Write the smallest code (`ponytail`).
  5. Add a Mermaid diagram if the idea is visual.
  6. Update `llms.txt`, `README.md`, `CONTEXT.md` and `docs/HANDOFF.md`.
- **Pages:** plain English, one idea per sentence. No `[bracket]` citations in page text (they are hard to read): link a quote or a named source inline, and list every source under Sources. Research notes keep a citation on every claim. Spell out every abbreviation at its first use on a page, e.g. "NAT (Network Address Translation)", and in `CONTEXT.md`. Every term is explained before a later page relies on it (`prerequisites` / `grounds` front matter).
- **One connected path:** the lessons tell one story, in the README's order. Each lesson opens with its number, a link to the lesson before it and one sentence on how it follows. It ends with "Where you are now": what the reader can do, the question left open, and the next lesson that answers it. When you add a lesson, update both neighbours and the README table.
  - Every section must help answer the lesson's own question. Anything else goes under "Look it up later" or on another page. Writing rules for us never go on a lesson page.
- **Industry-standard terms:** everywhere (pages, diagrams, research notes, glossary, code, chat), call each thing by the exact word software engineers agree on, and say what kind of thing it is: REST is an architectural style, gRPC an RPC framework, Kafka an event streaming platform, messaging a pattern.
  - Before using a name that is not in `docs/research/communication-styles.md` §8 or `CONTEXT.md`, search the web: the official source first, then how engineers use it. Record the word and its source in the topic's research note, and the term in `CONTEXT.md`.
  - When sources disagree, use the most common word and say what the others say. When no standard word exists, describe the thing in plain English and say the label is ours.
  - Plain English explains the standard term; it never replaces it. Check that an analogy is true for the same kind of thing.
- **Diagrams:** Mermaid inside the `.md` page by default. No PNGs and no static HTML. Build an interactive HTML page in `html/` only when stepping through a flow is the lesson, and only with the owner's OK. It is one self-contained file: inline SVG, CSS and a small JS stepper, with no kit and no CDN, built from the page's animation script.
- **Topics:** each topic is a backend design decision (e.g. REST vs gRPC vs GraphQL, bcrypt vs Argon2id). Read each option's official docs first, then compare them: features, pros and cons, when to use each, and real numbers. Use the technical terms developers use (e.g. access pattern, query pattern). The existing auth_service code does not pick topics; its bad practices go in a separate gaps doc.
- **Skills:** for every task, look for the best available skill and use it unasked: `grilling` + `domain-modeling` (mattpocock's `grill-with-docs`) to sharpen a design, `superpowers:brainstorming` for design work, `mattpocock-skills:research` for sources. Research notes are for the writer and may be long; anything the owner reads stays brief.
- **Code:** Python (FastAPI and its usual libraries). Keep comments short; explanations go in the Markdown page.
- **Chat** with the owner: always use the `caveman` and `i-have-adhd` skills for every reply: brief, to the point, structured. Load `caveman` with the Skill tool at the start of each session. `i-have-adhd` is set to start only when the owner types `/i-have-adhd:i-have-adhd`; if it is not on yet, remind the owner once in the first reply. If either skill is missing, install it or tell the owner how. Questions to the owner stay in full sentences. Pages and code comments stay in normal prose.
- **Page screenshots** for the owner: one image of the whole page, split into columns that read left to right, with folded parts closed. Break columns between blocks, never through a diagram or table.
- **Checks before commit:** `python3 -m pytest examples scripts` and `python3 scripts/check_links.py`.
- **Secrets:** never commit `.env` files. Only `*.example`.
