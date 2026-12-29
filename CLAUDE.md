# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # start the SolidStart dev server (vite dev)
npm run build      # tsc type-check + vite build (SolidStart + Nitro prerender into .output/public)
npm run lint       # ESLint (with eslint-plugin-solid)
npm run preview    # preview the production build locally
```

No test suite configured. CI (`.github/workflows/deploy.yml`) installs with Bun (`bun install`, `bun run build`, keyed on `bun.lock`) on Node 24; Nitro needs Node >= 22.22. Pull requests into `main` run lint and build through `.github/workflows/check.yml`.

## Architecture

**Stack:** SolidStart 2 (Solid 1.9) + TypeScript + Vite + `@solidjs/router`. Deployed as a static GitHub Pages site.

**Build pipeline:** `vite.config.ts` runs `solidStart()` plus `nitro()` with the `github-pages` preset. Every page is prerendered at build time to `.output/public/<route>.html` (`autoSubfolderIndex: false`, so GitHub Pages serves `/counter` from `counter.html` with no redirect), together with `404.html` and `.nojekyll`. CI uploads `.output/public`. Prerender uses `crawlLinks` plus the explicit `pages` list in `vite.config.ts`, which by convention names every route and also generates `/sitemap.xml` (`public/robots.txt` points to it); `failOnError: true` fails the build on any prerender error. `/kyc` is a standalone static page (`public/kyc.html`): the crawler ignores it and a dev-server middleware rewrites `/kyc` to `/kyc.html`.

**Prerendering means code runs at build time, not only in the browser.** Never touch `window`, `document`, `localStorage`, `navigator` or `matchMedia` during render or at module top level. Read them in `onMount` (or event handlers) and start from a default the prerendered HTML can show. Things that depend on screen width are better done in CSS.

**Routing:** file-based. `src/routes/<path>.tsx` is a thin route file that imports the page and re-exports it:
```tsx
import Page from '~/pages/features/counter/Counter'

export default Page
```
Keep the literal `export default` (an `export { default } from ...` re-export loses the route's CSS in the prerendered HTML). `src/routes/[...404].tsx` is the not-found page. Each route is code-split automatically. `src/app.tsx` holds the `<Router>`; `src/entry-server.tsx` holds the HTML document (`<head>` meta, `#root`).

A feature with child pages (see `marvel-hero-rush`) has a layout route `src/routes/<name>.tsx` that renders `props.children`, with its pages in `src/routes/<name>/` (`index.tsx` is the feature's main page). Its pages share one CSS Module.

**Page structure:**
- `src/pages/` — top-level pages (`Home`, `NotFound`)
- `src/pages/features/<name>/` — self-contained feature pages (each in their own folder)
- `src/components/` — `SiteHeader`, `SiteFooter` and `RouteError` (error boundary around each page), rendered by `src/app.tsx`. Feature pages don't add their own "← Home" link or site footer.
- Shared design tokens (`--text`, `--bg`, `--border`, `--accent`, `--surface-2`, `--brand-gradient`, …) live in `src/index.css`, with dark-mode values under `prefers-color-scheme: dark`.
- Each page has a sibling CSS Module (`<Name>.module.css`; use `class`, not `className`). Inline `style` only for data-driven values (bar widths, per-item colors).
- Links: `<A href>` from `@solidjs/router`. Use `rel="external"` for pages outside the app (e.g. `/kyc`, which is `public/kyc.html`).
- Page titles: `<Title>` from `@solidjs/meta`.

**Adding a new feature page:**
1. Create `src/pages/features/<name>/<Name>.tsx`
2. Add `src/routes/<name>.tsx` that imports and default-exports it
3. Add an entry to the `features` array in `src/pages/Home.tsx` (this is what populates the home grid: title, description, emoji, tags)
4. Add `/<name>` to the `pages` list in `vite.config.ts` (it feeds both prerendering and `/sitemap.xml`)

**Benchmark page:** `/benchmark` (`src/pages/features/benchmark/`) charts the React → SolidStart → redesign numbers from `bench/` (see `docs/solidstart-migration-benchmark.md`). Its data is typed constants in `Benchmark.tsx`; update them by hand after re-running the harness.

**Data pattern:** `WorkoutPlan.tsx` shows the established pattern for data-heavy pages — large typed data structures defined in the same file as the component, no external data files or API calls.

**Solid reminders:** components run once; read props as `props.x` (don't destructure), use `<For>`/`<Show>` instead of `map`/`&&` for lists and conditionals, and signals are functions (`count()`).
