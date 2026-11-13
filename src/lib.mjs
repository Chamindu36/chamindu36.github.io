// Shared helpers for the static site build. Zero dependencies.

export const SITE = {
  name: 'Chamindu Rathnaweera',
  short: 'Chamindu',
  role: 'Staff Software Engineer',
  focus: 'Backend, Infrastructure & Data Platforms',
  email: 'cudakara@gmail.com',
  linkedin: 'https://www.linkedin.com/in/chamindu-udakara/',
  github: 'https://github.com/Chamindu36',
  medium: 'https://medium.com/@cudakara',
};

/** Escape text for HTML. */
export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Render a conceptual box-and-arrow diagram as inline SVG.
 * Nodes: { id, x, y, w, h, label, sub?, tone? }  (label may contain \n)
 * Groups: { x, y, w, h, label }  — dashed boundary boxes drawn behind nodes
 * Edges: { from, to, label?, dashed?, side? } — side forces 'h' or 'v' routing
 */
export function diagram({ w, h, nodes, edges = [], groups = [], title }) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const out = [];
  out.push(
    `<svg class="dg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title || 'Architecture diagram')}" xmlns="http://www.w3.org/2000/svg">`,
    `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="dg-ah"/></marker></defs>`
  );
  for (const g of groups) {
    out.push(`<rect class="dg-group" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="14"/>`);
    if (g.label) out.push(`<text class="dg-glabel" x="${g.x + 14}" y="${g.y + 20}">${esc(g.label)}</text>`);
  }
  for (const e of edges) {
    const a = byId[e.from], b = byId[e.to];
    const ac = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
    const bc = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    const horiz = e.side ? e.side === 'h' : Math.abs(bc.x - ac.x) * a.h > Math.abs(bc.y - ac.y) * a.w;
    let x1, y1, x2, y2;
    if (horiz) {
      const dir = bc.x > ac.x ? 1 : -1;
      x1 = ac.x + (dir * a.w) / 2; y1 = e.y1 ?? ac.y;
      x2 = bc.x - (dir * b.w) / 2; y2 = e.y2 ?? bc.y;
    } else {
      const dir = bc.y > ac.y ? 1 : -1;
      x1 = e.x1 ?? ac.x; y1 = ac.y + (dir * a.h) / 2;
      x2 = e.x2 ?? bc.x; y2 = bc.y - (dir * b.h) / 2;
    }
    const pad = 3;
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    x2 -= ((x2 - x1) / len) * pad; y2 -= ((y2 - y1) / len) * pad;
    out.push(`<line class="dg-edge${e.dashed ? ' dashed' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#ah)"/>`);
    if (e.label) {
      const mx = (x1 + x2) / 2 + (e.dx || 0), my = (y1 + y2) / 2 + (e.dy ?? -7);
      out.push(`<text class="dg-elabel" x="${mx}" y="${my}" text-anchor="middle">${esc(e.label)}</text>`);
    }
  }
  for (const n of nodes) {
    const tone = n.tone || 'plain';
    out.push(`<g class="dg-node t-${tone}"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="12"/>`);
    const lines = String(n.label).split('\n');
    const subLines = n.sub ? String(n.sub).split('\n') : [];
    const total = lines.length * 17 + subLines.length * 15;
    let y = n.y + n.h / 2 - total / 2 + 13;
    for (const l of lines) { out.push(`<text class="dg-label" x="${n.x + n.w / 2}" y="${y}" text-anchor="middle">${esc(l)}</text>`); y += 17; }
    for (const l of subLines) { out.push(`<text class="dg-sub" x="${n.x + n.w / 2}" y="${y}" text-anchor="middle">${esc(l)}</text>`); y += 15; }
    out.push('</g>');
  }
  out.push('</svg>');
  return out.join('');
}

/** A figure wrapping a diagram with a caption. */
export const figure = (svg, caption) =>
  `<figure class="fig">${svg}${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;

/** Key-number tiles. items: [[value, label], ...] */
export const nums = (items, tone = 'mint') =>
  `<div class="nums t-${tone}">${items.map(([v, l]) => `<div class="num"><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;

/** A decision block: title, why, trade-off. */
export const decision = (title, why, tradeoff) =>
  `<div class="decision"><h3>${title}</h3><p>${why}</p>${tradeoff ? `<p class="tradeoff"><span>Trade-off</span>${tradeoff}</p>` : ''}</div>`;

/** A lesson block for "what went wrong". */
export const lesson = (title, what, change) =>
  `<div class="lesson"><h3>${title}</h3><p>${what}</p><p class="change"><span>Next time</span>${change}</p></div>`;

/** Facts row: [[label, value], ...] */
export const facts = (items) =>
  `<dl class="facts">${items.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

/** Section with anchor id. */
export const section = (id, title, body) =>
  `<section class="cs-sec" id="${id}"><h2><a href="#${id}">${title}</a></h2>${body}</section>`;
