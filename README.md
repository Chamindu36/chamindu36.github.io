# Chamindu36.github.io

Personal site: a short home page plus one long-form page per case study.

## Structure

```
build.mjs              # zero-dependency Node build: src/ → repo root
src/
  layout.mjs           # shared page shell (head, nav, theme toggle, footer)
  lib.mjs              # helpers: diagram(), nums(), decision(), lesson(), facts(), section()
  home.mjs             # home page content
  work/
    index.mjs          # order of case studies (home list + previous/next links)
    <slug>.mjs         # one case study each
  assets/site.css      # design system: pastel tones, light/dark
  assets/site.js       # theme toggle
index.html             # built
work/<slug>/index.html # built
assets/site.*          # copied by the build
```

## Edit and build

```bash
node build.mjs           # writes to the repo root (what GitHub Pages serves)
node build.mjs ./preview # or build somewhere else to check first
```

Requires Node 18+. No `npm install` needed.

## Adding a case study

1. Copy `src/work/data-lake.mjs` to `src/work/<new-slug>.mjs` and edit it.
2. Add it to `src/work/index.mjs`.
3. Run `node build.mjs`. 

Diagrams are conceptual boxes and arrows drawn by `diagram()` in `src/lib.mjs`.
Keep them generic: no internal system, customer or vendor names.
