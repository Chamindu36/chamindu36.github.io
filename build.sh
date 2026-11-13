#!/usr/bin/env bash
# =============================================================
#  build.sh — Portfolio static site builder
#  Assembles partials + inlines CSS & JS into dist/index.html
#  Works on file:// with no server required.
#
#  Usage:
#    chmod +x build.sh   (first time only)
#    ./build.sh
#
#  Output: dist/index.html  (fully self-contained)
# =============================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DIST="$SCRIPT_DIR/dist"
OUT="$DIST/index.html"

mkdir -p "$DIST"

CSS_FILE="$SCRIPT_DIR/assets/styles.css"
JS_FILE="$SCRIPT_DIR/assets/main.js"
PARTIALS_DIR="$SCRIPT_DIR/partials"

# Ordered list of partials (must match data-partial order in index.html)
PARTIALS=(
  hero
  expertise
  about
  skills
  experience
  projects
  adr
  writing
  certifications
  testimonials
  achievements
  contact
)

echo "🔨 Building portfolio..."

# ── Start writing output ──────────────────────────────────────
cat > "$OUT" << 'HTML_HEAD'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Chamindu Rathnaweera · Staff Software Engineer · Backend, Infrastructure & Data Platforms · Amsterdam</title>
  <meta name="description" content="Staff Software Engineer at Fashion Cloud, Amsterdam. Backend, infrastructure and data platform engineer: large-scale pipelines, AWS infrastructure with Terraform, and live-system migrations." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,300;0,14..32,400;0,14..32,500;0,14..32,600;0,14..32,700;0,14..32,800;1,14..32,400&family=JetBrains+Mono:wght@400;500;600;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,500;0,8..60,600;0,8..60,700;1,8..60,400&display=swap" rel="stylesheet" />
  <style>
HTML_HEAD

# Inline CSS
cat "$CSS_FILE" >> "$OUT"

cat >> "$OUT" << 'HTML_AFTER_CSS'
  </style>
</head>
<body>

<nav>
  <div class="nav-brand">Chamindu<em>.</em></div>
  <div class="nav-links" id="nl">
    <a href="#expertise">Expertise</a>
    <a href="#about">About</a>
    <a href="#skills">Skills</a>
    <a href="#experience">Experience</a>
    <a href="#projects">Projects</a>
    <a href="#adr">Architecture</a>
    <a href="#writing">Writing</a>
    <a href="#contact" class="nav-cta">Contact</a>
  </div>
  <div class="ham" onclick="document.getElementById('nl').classList.toggle('open')">
    <span></span><span></span><span></span>
  </div>
</nav>

HTML_AFTER_CSS

# Inline each partial
for name in "${PARTIALS[@]}"; do
  partial="$PARTIALS_DIR/${name}.html"
  if [[ -f "$partial" ]]; then
    echo "  ✓ $name"
    cat "$partial" >> "$OUT"
    echo "" >> "$OUT"
  else
    echo "  ⚠ WARNING: partials/${name}.html not found — skipping"
  fi
done

# Footer + inline JS
cat >> "$OUT" << 'HTML_FOOTER'
<footer>
  <span class="ft">© 2026 Chamindu Rathnaweera · Amsterdam</span>
  <span class="ft">Staff Software Engineer · Backend, Infrastructure & Data Platforms</span>
</footer>

<script>
HTML_FOOTER

# Inline JS — strip the async DOMContentLoaded bootstrap (partials already in DOM)
# We remove the block: document.addEventListener('DOMContentLoaded', async () => { ... });
# and the trailing window.icon = icon; line is kept — only the bootstrap is removed.
sed '/^document\.addEventListener.*DOMContentLoaded/,/^});/d' "$JS_FILE" >> "$OUT"

# Remove the loadPartials() call since everything is already inlined —
# replace DOMContentLoaded bootstrap with direct initFade + initNav
cat >> "$OUT" << 'HTML_END'

// Inlined build: partials are already in DOM, run directly
document.addEventListener('DOMContentLoaded', () => {
  initFade();
  initNav();
});
</script>
</body>
</html>
HTML_END

# Copy photos directory — skip files already present in dist/photos
# so a real profile.jpg placed in dist/photos is never overwritten by a placeholder
if [[ -d "$SCRIPT_DIR/photos" ]]; then
  mkdir -p "$DIST/photos"
  for f in "$SCRIPT_DIR/photos/"*; do
    fname="$(basename "$f")"
    if [[ ! -f "$DIST/photos/$fname" ]]; then
      cp "$f" "$DIST/photos/$fname"
    fi
  done
  echo "  ✓ photos/"
fi

SIZE=$(wc -c < "$OUT" | tr -d ' ')
LINES=$(wc -l < "$OUT" | tr -d ' ')

echo ""
echo "✅ Build complete!"
echo "   Output : dist/index.html"
echo "   Size   : ${SIZE} bytes"
echo "   Lines  : ${LINES}"
echo ""
echo "   Open in browser:"
echo "   open dist/index.html"
