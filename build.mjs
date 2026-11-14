#!/usr/bin/env node
// Builds the static site: src/ → OUT_DIR (default: repo root).
//   node build.mjs            → writes index.html, work/<slug>/index.html, assets/site.*
//   node build.mjs ./preview  → writes to ./preview instead
import { mkdirSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout } from './src/layout.mjs';
import { home } from './src/home.mjs';
import { WORK } from './src/work/index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = process.argv[2] ? join(process.cwd(), process.argv[2]) : here;

const write = (rel, html) => {
  const p = join(OUT, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, html);
  console.log('  ✓', rel);
};

console.log(`Building → ${OUT}`);

// Home
write('index.html', layout({
  description: 'Staff Software Engineer in Amsterdam. Backend, infrastructure and data platforms: live migrations, large-scale pipelines, AWS. Case studies with architecture and decisions.',
  body: home(WORK),
  bodyClass: 'home',
}));

// Case studies, with previous/next links
WORK.forEach((w, i) => {
  const root = '../../';
  const prev = WORK[i - 1], next = WORK[i + 1];
  const pager = `<nav class="pager" aria-label="More case studies">
    ${prev ? `<a href="${root}work/${prev.slug}/"><small>← Previous</small><span>${prev.title}</span></a>` : ''}
    ${next ? `<a class="next" href="${root}work/${next.slug}/"><small>Next →</small><span>${next.title}</span></a>` : ''}
  </nav>`;
  const head = `<a class="crumb" href="${root}./#work">← All work</a>
  <header class="cs-head">
    <div class="eyebrow"><span>${w.year}</span><span>·</span><span class="pill t-${w.tone}">${w.status}</span></div>
    <h1>${w.title}</h1>
    <p class="lede">${w.lede}</p>
  </header>`;
  write(`work/${w.slug}/index.html`, layout({
    title: w.title,
    description: w.short,
    root,
    body: `<article>${head}${w.body()}${pager}</article>`,
  }));
});

// Assets
mkdirSync(join(OUT, 'assets'), { recursive: true });
for (const f of readdirSync(join(here, 'src/assets'))) {
  copyFileSync(join(here, 'src/assets', f), join(OUT, 'assets', f));
  console.log('  ✓ assets/' + f);
}
console.log('Done.');
