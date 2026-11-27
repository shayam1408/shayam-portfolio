# AGENTS.md — Engineering Guardrails

Non-negotiable engineering rules for **Shayam Satish Shetty — AI & Full-Stack Systems Portfolio**:

1. **Pure Static Architecture (Zero SSR):**
   - Built with **Astro** in `output: 'static'` mode (`build.assets: 'assets'`).
   - Zero server-side runtime dependencies, zero backend databases required to render pages.
   - Every route (`/`, `/about`, `/skills`, `/projects`, `/experience`, `/contact`, `/404`) must pre-render into static HTML inside `dist/`.

2. **Cloudflare Pages Deployment Ready:**
   - Node.js version is pinned to `22` in `.nvmrc`.
   - `npm run build` outputs clean static files to `dist/`.
   - `public/_headers` enforces:
     - `Cache-Control: public, max-age=31536000, immutable` on hashed `/assets/*` and `/fonts/*`.
     - `Cache-Control: public, max-age=0, must-revalidate` on HTML documents.
     - Security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and a clean `Permissions-Policy`.
   - `public/_redirects` provides clean routing rules and custom `404.html` handling.
   - `wrangler.jsonc` configures `assets: { directory: "./dist" }` for parity across Cloudflare Pages and Cloudflare Workers Static Assets.
   - Total output stays well under Cloudflare's 20,000-file and 25 MiB/file limits.

3. **SEO & Production Hygiene:**
   - Semantic HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`), one `<h1>` per page, logical heading order.
   - Complete Open Graph & Twitter meta tags with canonical URLs and a 1200×630 `og:image`.
   - JSON-LD `Person` + `WebSite` structured data for Shayam Satish Shetty.
   - `public/robots.txt`, `public/sitemap.xml`, and custom SVG favicon (`public/favicon.svg`).

4. **Awwwards Quality Bar (Design 40% | Usability 30% | Creativity 20% | Content 10%):**
   - Single tokenized design system in `src/styles/tokens.css` (OKLCH colors, fluid `clamp()` typography, unified spacing and motion tokens).
   - One signature interactive moment (**The 120ms Contract Bench**) with touch and `prefers-reduced-motion` parity.
   - Performance targets: LCP < 1.5s, CLS < 0.05, INP < 100ms, sustained 60fps, initial view < 3MB, zero console errors.
   - Accessibility: WCAG 2.2 AA, skip-to-content link, visible `:focus-visible` rings, `>= 44px` touch targets, zero horizontal overflow from 320px to 1920px+.
   - Real, proof-read content only — zero lorem ipsum or placeholder strings.
