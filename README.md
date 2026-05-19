# chamindu36.github.io

Personal portfolio site for Chamindu Rathnaweera — Staff Software Engineer, Amsterdam.

## Project Structure

```
├── index.html          ← Final built file (open this in browser)
├── index.shell.html    ← Dev shell (edit this, not index.html)
├── build.sh            ← Build script — assembles everything into index.html
├── assets/
│   ├── styles.css      ← All CSS
│   └── main.js         ← Icons, partial loader, scroll/nav behaviour
├── partials/           ← One HTML file per section (edit these)
│   ├── hero.html
│   ├── expertise.html
│   ├── about.html
│   ├── skills.html
│   ├── experience.html
│   ├── projects.html
│   ├── adr.html
│   ├── writing.html
│   ├── certifications.html
│   ├── testimonials.html
│   ├── achievements.html
│   └── contact.html
├── photos/
│   └── profile.jpg     ← Drop your profile photo here
└── dist/
    └── index.html      ← Build output (same as root index.html)
```

## Editing Content

All content lives in `partials/`. Edit the relevant file for the section you want to change — `experience.html`, `projects.html`, etc. Styles go in `assets/styles.css`.

## Building

After editing any partial or CSS/JS file, run the build script to assemble everything into a single self-contained `index.html`:

```bash
# First time only — make the script executable
chmod +x build.sh

# Build
./build.sh

# Promote the build to the root (what GitHub Pages serves)
cp dist/index.html index.html
```

The build script inlines all CSS and JS, stitches in every partial, and writes `dist/index.html`. The output works on `file://` with no server required.

## Adding Your Profile Photo

1. Save your photo as `photos/profile.jpg`
2. Also place a copy at `dist/photos/profile.jpg`
3. The build script will never overwrite an existing `dist/photos/profile.jpg`, so your real photo is preserved across builds

## Local Preview (optional)

The built `index.html` opens directly in any browser. If you want to preview the unbuilt shell with live partial loading (requires HTTP):

```bash
# Python — built-in on macOS
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploying to GitHub Pages

Push `index.html` (the built file) to the `main` branch. GitHub Pages serves it over HTTPS, so the partial-loading shell (`index.shell.html`) also works there if you ever want to use it directly.

```bash
git add .
git commit -m "update portfolio"
git push origin main
```
