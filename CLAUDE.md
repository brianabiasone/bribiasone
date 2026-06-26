# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static portfolio site for UX designer Bri Biasone. Plain HTML/CSS/JS — **no build system, no package manager, no framework, no tests.** Hosted on GitHub Pages (see `CNAME` → `bribiasone.com`); the repo root is served directly, so any committed change to a tracked file on the deployed branch goes live.

## Running locally

There is nothing to compile. Open an HTML file directly, or serve the root over HTTP so relative paths and `clipboard`/iframe scripts behave like production:

```sh
python3 -m http.server 8000   # then visit http://localhost:8000
```

Deploying = push to the GitHub Pages branch. There are no lint/test/build commands.

## Architecture

**Pages** are independent top-level HTML files, each a full document that re-includes the shared `<head>` boilerplate (Inter font, AOS library, `css/style.css`) and a hand-copied navbar/footer. There is no templating or partial-include mechanism — **shared chrome (navbar, footer, head tags) must be edited in every page file to stay consistent.** Pages: `index.html` (home), `about.html`, `work.html`, `contact.html`, and case studies like `digest-diary.html`.

**CSS** is a single import graph. `css/style.css` is the only stylesheet linked by pages; it `@import`s everything else in a deliberate order:
- `base/` — `reset.css`, `tokens.css` (`:root` custom properties for the redesign — colors, gradients, fluid `--gutter`/`--container`, and `--p`), `globals.css` (typography), `colors.css` (named `.{color}-bg` utility classes used for case-study section backgrounds).
- `components/` — reusable pieces (`navbar`, `footer`, `hero`, `hero-morph`, `work-item`, `case-study-components`, `post-it`, `journey-map`, `table-of-contents`, etc.).
- `pages/` — per-page overrides (`home`, `about`, `work`, `contact`).

When adding a new stylesheet, add it to the `@import` list in `css/style.css` — pages do **not** link CSS files individually. Note `base/colors.css` is imported last; mind cascade order when overriding.

**Design system (redesign):** `base/tokens.css` holds the new palette/shape tokens; prefer these vars (`--ink`, `--accent`, `--card-glass`, `--radius-card`, `--gutter`) over hardcoded values. Type scales with `clamp()` rather than per-breakpoint font sizes. Redesign assets (wave SVGs, hero photo, phone mockup) live in `img/redesign/`.

**Homepage scroll-morph:** `index.html` (`<body class="home">`) opens in a dark hero and morphs to the light layout as you scroll. `scripts/scroll-morph.js` is a single rAF scroll loop that writes `--p` (0→1) on `:root` and per-element `--py` (parallax); CSS in `components/hero-morph.css` + the `body.home` rules in `navbar.css` interpolate everything from `--p` (via `color-mix`/`calc`). It's progressive enhancement: the script adds `body.morph` only on wide screens with motion allowed, so no-JS / reduced-motion / mobile fall back to a static, readable dark-hero-then-light page. The shared navbar/footer were restyled to the new design across all pages; **inner page bodies (about/work/contact/case studies) are still the legacy layout** and are a later pass.

**JavaScript** is per-feature vanilla scripts in `scripts/`, included only on pages that need them. Each guards itself (`if (!el) return`) so it's safe to load anywhere:
- `scroll-morph.js` — homepage dark→light hero morph + parallax (see above).
- `email-copy.js` — copies an obfuscated (char-code split) email to clipboard on `.button-copy` click; used on `contact.html`.
- `iframe-toggle.js` — expand/collapse toggle for case-study embeds on `.case-study-button .button-social`; used on case-study pages.

**AOS** (Animate On Scroll, loaded from CDN) powers section reveals on the light content. It's initialized via an inline `<script>` in each page's `<head>`; elements opt in with `data-aos` attributes. (Note: AOS keeps `data-aos` elements at `opacity:0` until a scroll event fires — they look invisible in a static headless screenshot until you scroll.)

## Conventions

- Background color variants come from the named classes in `base/colors.css` (`.blue-bg`, `.purple-bg`, etc.) — reuse these rather than hardcoding hex.
- Case-study pages compose the `components/case-study-components.css` building blocks (post-it, journey-map, table-of-contents, hmw-board, experience).
- The site is mid-responsive-rework (recent commits add viewport/responsiveness); expect breakpoints to be incomplete.
