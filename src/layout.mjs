import { SITE, esc } from './lib.mjs';

const ICON = {
  sun: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
};

/**
 * Wrap page content in the shared shell.
 * root: relative path back to site root ('' for home, '../../' for /work/slug/)
 */
export function layout({ title, description, body, root = '', path = '/' }) {
  const fullTitle = title ? `${title} · ${SITE.name}` : `${SITE.name} · ${SITE.role} · ${SITE.focus}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}" />
<meta property="og:title" content="${esc(fullTitle)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:type" content="website" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="${root}assets/site.css" />
<script>
  (function () {
    var t = null;
    try { t = localStorage.getItem('theme'); } catch (e) {}
    if (!t) t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
  })();
</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <div class="wrap head-row">
    <a class="brand" href="${root}./">${SITE.short}<span>.</span></a>
    <nav class="nav" aria-label="Main">
      <a href="${root}./#work">Work</a>
      <a href="${root}./#decisions">Decisions</a>
      <a href="${root}./#about">About</a>
      <a href="${root}./#contact">Contact</a>
      <button class="theme" type="button" aria-label="Toggle dark mode" title="Toggle theme">
        <span class="i-sun">${ICON.sun}</span><span class="i-moon">${ICON.moon}</span>
      </button>
    </nav>
  </div>
</header>
<main id="main" class="wrap">
${body}
</main>
<footer class="site-foot">
  <div class="wrap foot-row">
    <span>© 2026 ${SITE.name} · Amsterdam</span>
    <span class="foot-links"><a href="${SITE.linkedin}">LinkedIn</a><a href="${SITE.github}">GitHub</a><a href="${SITE.medium}">Medium</a></span>
  </div>
</footer>
<script src="${root}assets/site.js"></script>
</body>
</html>
`;
}
