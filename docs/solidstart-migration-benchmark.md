# React → SolidStart migration: benchmark

Measured on 2026-12-07, before and after migrating the site from React 19 + Vite (client-rendered SPA,
React Compiler, Chakra UI on one page) to SolidStart 2 (Solid 1.9, every page prerendered to static HTML).

## Method

- Both builds served by the same static server (`bench/server.mjs`), which mimics GitHub Pages:
  exact file, `<path>.html`, otherwise `404.html` with status 404; gzip on.
- **Page loads** (`bench/run.mjs`): Chromium via Playwright, fresh context per run (cold cache),
  phone viewport 390×844, **4× CPU throttling**, slow 4G (150 ms RTT, 1.6 Mbps down).
  7 runs per route, median reported.
- **Interactions**: desktop viewport, 4× CPU throttling, warm page. Time from a synchronous
  click/input to the next painted frame. Median of 20–30 repetitions.
- **Build time** (`bench/buildtime.sh`): cold `npm run build` (caches cleared), 3 runs.
- Raw results: `bench/result-react.json`, `bench/result-solid.json`, `bench/result-revamp.json`.
- The same numbers are shown as charts on the site at [`/benchmark`](https://fandok.github.io/benchmark).

## Summary

| | React (before) | SolidStart (after) |
|---|---|---|
| First paint, typical page (phone, slow 4G) | ~0.9 s | **~0.4 s** |
| First paint, Padel Level | 2.15 s | **0.46 s** |
| JS downloaded, home page (gzip) | 86 KB | **22 KB** |
| JS downloaded, Padel Level (gzip) | 183 KB | **42 KB** |
| Main-thread script time, Padel Level | 627 ms | **46 ms** |
| Padel checkbox tick → next frame | 80 ms | **4 ms** |
| Total site output, JS+CSS+HTML gzip (excl. KYC deck) | 214 KB | **107 KB** |
| Cold build time | 4.8–5.7 s | 5.6–5.9 s |

The two biggest wins come from different places:

1. **Prerendered HTML**: the React site sent an empty `<div id="root">` and painted only after the
   whole bundle ran. Now the HTML already holds the page, so first paint no longer waits for JS.
2. **Smaller runtime**: Solid's runtime plus per-route code splitting replaces React + React DOM +
   React Router in one 86 KB bundle, and the Padel page no longer ships Chakra UI + Emotion
   (~100 KB gzip) — it uses a CSS module that reproduces the same look.

## Page loads (phone, 4× CPU, slow 4G; median of 7)

| Route | First contentful paint, ms | JS transferred, KB | Script time, ms | Total blocking time, ms | JS heap, MB |
|---|---|---|---|---|---|
| `/` | 904 → **396** | 86.1 → **22.3** | 63 → **35** | 0 → 0 | 2.1 → 1.6 |
| `/counter` | 888 → **392** | 86.1 → **21.9** | 56 → **50** | 0 → 0 | 2.0 → 1.5 |
| `/workout-plan` | 960 → **504** | 86.1 → **29.5** | 70 → **44** | 0 → 0 | 2.1 → 1.7 |
| `/kyc` | 260 → 264 | 0 → 0 | 5 → 4 | 41 → 36 | 1.1 → 1.1 |
| `/lomba-sihir` | 964 → **464** | 86.1 → **26.5** | 76 → **31** | 0 → 0 | 2.2 → 2.0 |
| `/padel-level` | 2152 → **464** | 182.9 → **42.1** | 627 → **46** | 0 → 0 | 8.0 → 1.7 |
| `/sea-kickoff-rosters` | 1556 → **440** | 110.4 → **47.0** | 224 → **66** | 0 → 100 | 4.4 → 5.0 |
| `/nope` (404) | 924 → **380** | 86.1 → **21.8** | 85 → **43** | 0 → 0 | 2.0 → 1.5 |

LCP equals FCP on every route in both builds; CLS is 0 everywhere.

`/kyc` is a standalone static HTML deck (`public/kyc.html`) in both builds and is unaffected.

**Time until the real content is on screen** (`bench/ready.mjs`, same conditions; median of 7):

| What | React | SolidStart |
|---|---|---|
| Roster: first player row visible | 1354 ms | **851 ms** |
| Padel: "Start assessment" button visible | 1988 ms | **470 ms** |
| Lomba Sihir: setlist visible | 897 ms | **471 ms** |

The roster list itself is still rendered in the browser after hydration (table on wide screens,
cards on phones, which the prerendered HTML cannot know), so its paint is less early than the other
pages and its hydration shows up as 100 ms of blocking time after first paint. It is still ~0.5 s
sooner than before.

## Interactions (desktop, 4× CPU; ms to next frame)

| Interaction | Median | p90 | Change |
|---|---|---|---|
| Counter click | 3.2 → **1.8** | 5.1 → 3.5 | −44% |
| Roster: search input | 151.7 → **134.8** | 468.1 → 381.1 | −11% |
| Roster: status chip | 161.7 → 163.2 | 285.5 → 246.3 | ±0 |
| Roster: sort column | 302.8 → **252.1** | 451.4 → 355.1 | −17% |
| Padel: tick a checkbox | 80.1 → **4.1** | 100.8 → 8.0 | −95% |
| Padel: next/back step | 115.2 → **19.1** | 135.6 → 27.1 | −83% |
| Lomba: mark played | 8.2 → **5.5** | 16.7 → 8.0 | −32% |
| Lomba: expand song | 8.5 → 8.8 | 16.4 → 12.3 | ±0 |
| Home ↔ Workout client navigation | 10.3 → 11.0 | 23.0 → 16.1 | ±0 |

Roster filtering is dominated by TanStack Table's row-model work and by recreating ~350 table rows,
which both versions do, so it gains little. The Padel page gains the most: under Chakra each tick
re-rendered styled components; in Solid only the checkbox and the count update.

## Build

| | React | SolidStart |
|---|---|---|
| Cold `npm run build` | 5.66 / 4.81 / 4.76 s | 5.79 / 5.86 / 5.59 s |

The build is ~1 s slower: it now type-checks, builds a client and a server bundle, and prerenders
7 pages with Nitro (~0.3 s).

## After the redesign

The site then got a redesign (shared header and footer on every page, new home page, new
`/benchmark` page). Same harness, same machine, same day:

| | React | SolidStart | SolidStart + redesign |
|---|---|---|---|
| First paint, home | 904 ms | 396 ms | 452 ms |
| First paint, median of the 7 pages | 960 ms | 440 ms | 452 ms |
| First paint, Padel Level | 2152 ms | 464 ms | 484 ms |
| JS downloaded, home (gzip) | 86.1 KB | 22.3 KB | 23.3 KB |
| JS downloaded, rosters (gzip) | 110.4 KB | 47.0 KB | 48.0 KB |
| Script time, Padel Level | 627 ms | 46 ms | 40 ms |
| Padel checkbox → next frame (median) | 80.1 ms | 4.1 ms | 6.1 ms |
| Rosters sort → next frame (median) | 302.8 ms | 252.1 ms | 245.6 ms |
| Rosters: first player shown | 1354 ms | 851 ms | 775 ms |
| Total JS+CSS+HTML gzip, same 7 pages* | 214.3 KB | 106.8 KB | 110.7 KB |
| Cold build (3 runs) | 5.66 / 4.81 / 4.76 s | 5.79 / 5.86 / 5.59 s | 5.12 / 5.35 / 5.15 s |

\* Excludes the KYC deck (static HTML in all builds) and the new `/benchmark` page (14.7 KB).
Measured with one gzip pass over every output file, so the first two columns differ slightly from
the summary above.

The redesign costs about 4 KB in total, mostly the header and footer markup now in every page's
HTML, and ~50 ms of first paint on the home page, which grew from 26 to 29 KB. The other
differences between the two SolidStart columns are within run-to-run noise.

## After Kobalte

The controls then moved to [Kobalte](https://kobalte.dev) 0.13 (headless, Solid-native UI). The
roster list was also changed to render as a table in the HTML, which CSS turns into cards on
phones (it used to wait for JS `matchMedia`). Only the first 40 players are prerendered; the
rest appear once JS loads. Same harness, against the redesign build:

| | Redesign | + Kobalte |
|---|---|---|
| Rosters: first player shown | 775 ms | 475 ms |
| JS downloaded, rosters (gzip) | 48 KB | 85 KB |
| JS downloaded, Padel Level (gzip) | 43.2 KB | 62.4 KB |
| JS downloaded, workout plan (gzip) | 29.7 KB | 45.6 KB |
| JS downloaded, counter (gzip) | 22.0 KB | 27.1 KB |
| Counter click → next frame (median) | 2.0 ms | 3.4 ms |
| Padel checkbox → next frame (median) | 6.1 ms | 17.0 ms |
| Lomba "played" toggle → next frame | 5.0 ms | 9.0 ms |
| Rosters search → next frame | 126 ms | 155 ms |
| Rosters sort → next frame | 246 ms | 356 ms |

The roster list now shows up 300 ms sooner, and works without JS. In exchange, every page
loads 5–37 KB more JS, and small taps take about twice as long, though they all stay under
20 ms. The roster sort is now slower than in the React build (303 ms). A CPU profile shows
the extra time going to general DOM work, with no single hotspot. Raw numbers:
`bench/result-kobalte.json`.

## Reproduce

```bash
npm run build                                   # -> .output/public
node bench/server.mjs .output/public 4174 &     # GitHub-Pages-like static server
node bench/run.mjs http://localhost:4174 solid 7
node bench/ready.mjs solid=http://localhost:4174   # label=url pairs; default React :4173 + Solid :4174
bench/buildtime.sh "$PWD" 3
```

The scripts need Playwright with Chromium (`require('playwright')`), which is not a project
dependency.
