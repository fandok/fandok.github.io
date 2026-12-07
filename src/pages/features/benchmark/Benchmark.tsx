import { For, Show } from 'solid-js'
import { Title } from '@solidjs/meta'
import { Collapsible } from '@kobalte/core/collapsible'
import styles from './Benchmark.module.css'

// ── Data ─────────────────────────────────────────────────────────────────────
// Measured with the harness in bench/ (see docs/solidstart-migration-benchmark.md):
// Chromium, phone viewport, 4× CPU slowdown, slow-4G network, median of 7 cold loads.

type Build = 'react' | 'solid' | 'revamp'
type Triple = Record<Build, number>

const BUILDS: { id: Build; name: string; short: string }[] = [
  { id: 'react', name: 'React + Vite (before)', short: 'React' },
  { id: 'solid', name: 'SolidStart migration', short: 'SolidStart' },
  { id: 'revamp', name: 'SolidStart + redesign', short: 'Redesign' },
]

type RouteRow = {
  route: string
  name: string
  fcp: Triple
  jsKb: Triple
  scriptMs: Triple
  tbt: Triple
  heapMb: Triple
}

const ROUTES: RouteRow[] = [
  { route: '/', name: 'Home', fcp: { react: 904, solid: 396, revamp: 452 }, jsKb: { react: 86.1, solid: 22.3, revamp: 23.3 }, scriptMs: { react: 63, solid: 35, revamp: 38 }, tbt: { react: 0, solid: 0, revamp: 0 }, heapMb: { react: 2.1, solid: 1.6, revamp: 1.8 } },
  { route: '/counter', name: 'Counter', fcp: { react: 888, solid: 392, revamp: 416 }, jsKb: { react: 86.1, solid: 21.9, revamp: 22.0 }, scriptMs: { react: 56, solid: 50, revamp: 41 }, tbt: { react: 0, solid: 0, revamp: 0 }, heapMb: { react: 2.0, solid: 1.5, revamp: 1.6 } },
  { route: '/workout-plan', name: 'Workout Plan', fcp: { react: 960, solid: 504, revamp: 480 }, jsKb: { react: 86.1, solid: 29.5, revamp: 29.7 }, scriptMs: { react: 70, solid: 44, revamp: 39 }, tbt: { react: 0, solid: 0, revamp: 0 }, heapMb: { react: 2.1, solid: 1.7, revamp: 1.8 } },
  { route: '/lomba-sihir', name: 'Lomba Sihir', fcp: { react: 964, solid: 464, revamp: 472 }, jsKb: { react: 86.1, solid: 26.5, revamp: 26.7 }, scriptMs: { react: 76, solid: 31, revamp: 38 }, tbt: { react: 0, solid: 0, revamp: 0 }, heapMb: { react: 2.2, solid: 2.0, revamp: 2.0 } },
  { route: '/padel-level', name: 'Padel Level', fcp: { react: 2152, solid: 464, revamp: 484 }, jsKb: { react: 182.9, solid: 42.1, revamp: 43.2 }, scriptMs: { react: 627, solid: 46, revamp: 40 }, tbt: { react: 0, solid: 0, revamp: 0 }, heapMb: { react: 8.0, solid: 1.7, revamp: 1.8 } },
  { route: '/sea-kickoff-rosters', name: 'Valorant Rosters', fcp: { react: 1556, solid: 440, revamp: 448 }, jsKb: { react: 110.4, solid: 47.0, revamp: 48.0 }, scriptMs: { react: 224, solid: 66, revamp: 105 }, tbt: { react: 0, solid: 100, revamp: 122 }, heapMb: { react: 4.4, solid: 5.0, revamp: 5.1 } },
  { route: '/nope', name: '404 page', fcp: { react: 924, solid: 380, revamp: 420 }, jsKb: { react: 86.1, solid: 21.8, revamp: 22.0 }, scriptMs: { react: 85, solid: 43, revamp: 41 }, tbt: { react: 0, solid: 0, revamp: 0 }, heapMb: { react: 2.0, solid: 1.5, revamp: 1.6 } },
]

type Interaction = { id: string; name: string; median: Triple; p90: Triple }

const INTERACTIONS: Interaction[] = [
  { id: 'counterClick', name: 'Counter: click', median: { react: 3.2, solid: 1.8, revamp: 2.0 }, p90: { react: 5.1, solid: 3.5, revamp: 2.7 } },
  { id: 'padelCheckbox', name: 'Padel: tick a box', median: { react: 80.1, solid: 4.1, revamp: 6.1 }, p90: { react: 100.8, solid: 8.0, revamp: 8.4 } },
  { id: 'padelStep', name: 'Padel: next step', median: { react: 115.2, solid: 19.1, revamp: 19.9 }, p90: { react: 135.6, solid: 27.1, revamp: 34.4 } },
  { id: 'lombaPlayed', name: 'Lomba: mark played', median: { react: 8.2, solid: 5.5, revamp: 5.0 }, p90: { react: 16.7, solid: 8.0, revamp: 8.3 } },
  { id: 'lombaExpand', name: 'Lomba: open lyrics', median: { react: 8.5, solid: 8.8, revamp: 5.7 }, p90: { react: 16.4, solid: 12.3, revamp: 12.4 } },
  { id: 'rosterSearch', name: 'Rosters: search', median: { react: 151.7, solid: 134.8, revamp: 126.3 }, p90: { react: 468.1, solid: 381.1, revamp: 269.0 } },
  { id: 'rosterChip', name: 'Rosters: filter chip', median: { react: 161.7, solid: 163.2, revamp: 159.0 }, p90: { react: 285.5, solid: 246.3, revamp: 210.9 } },
  { id: 'rosterSort', name: 'Rosters: sort', median: { react: 302.8, solid: 252.1, revamp: 245.6 }, p90: { react: 451.4, solid: 355.1, revamp: 321.3 } },
  { id: 'navHomeToWorkout', name: 'Home → Workout (client nav)', median: { react: 10.3, solid: 11.0, revamp: 15.7 }, p90: { react: 23.0, solid: 16.1, revamp: 23.2 } },
]

type ReadyRow = { name: string; ms: Triple }

const READY: ReadyRow[] = [
  { name: 'Padel: start button usable', ms: { react: 1988, solid: 470, revamp: 475 } },
  { name: 'Lomba: setlist shown', ms: { react: 897, solid: 471, revamp: 447 } },
  { name: 'Rosters: first player shown', ms: { react: 1354, solid: 851, revamp: 775 } },
]

/**
 * Gzipped JS + CSS + HTML of the same seven pages in every build (the KYC deck, which is static HTML, excluded).
 * The redesign's own new page (this one, 14.7 KB) is left out so the builds compare like for like.
 */
const TOTAL_KB: Triple = { react: 214.3, solid: 106.8, revamp: 110.7 }
/** Wall-clock `npm run build` seconds, three runs each. */
const BUILD_SECONDS: Record<Build, number[]> = { react: [5.66, 4.81, 4.76], solid: [5.79, 5.86, 5.59], revamp: [5.12, 5.35, 5.15] }

// ── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number, digits = 0) => n.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits })
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[xs.length >> 1]
const medianOf = (pick: (r: RouteRow) => number) => median(ROUTES.map(pick))

/** "−56%" style change from React to the latest build. */
function change(from: number, to: number) {
  if (from === 0) return to === 0 ? '±0%' : 'new'
  const pct = Math.round(((to - from) / from) * 100)
  return pct === 0 ? '±0%' : `${pct > 0 ? '+' : '−'}${Math.abs(pct)}%`
}

// ── Chart ────────────────────────────────────────────────────────────────────

type Group = { label: string; sub?: string; values: Triple }

/** Grouped horizontal bars: one row per group, one bar per build. Lower is better everywhere on this page. */
function BarChart(props: { title: string; unit: string; digits?: number; groups: Group[] }) {
  const max = () => Math.max(...props.groups.flatMap((g) => BUILDS.map((b) => g.values[b.id])))
  const pct = (v: number) => `${max() === 0 ? 0 : (v / max()) * 100}%`
  const value = (v: number) => `${fmt(v, props.digits ?? 0)} ${props.unit}`

  return (
    <figure class={styles.chart}>
      <figcaption class={styles.chartTitle}>
        {props.title} <span class={styles.lower}>lower is better</span>
      </figcaption>
      <div class={styles.rows}>
        <For each={props.groups}>
          {(g) => (
            <div class={styles.row} tabindex="0" aria-label={`${g.label}: ${BUILDS.map((b) => `${b.short} ${value(g.values[b.id])}`).join(', ')}`}>
              <div class={styles.rowLabel}>
                <span>{g.label}</span>
                <Show when={g.sub}>
                  <code>{g.sub}</code>
                </Show>
              </div>
              <div class={styles.bars}>
                <For each={BUILDS}>
                  {(b) => (
                    <div class={styles.barLine}>
                      <span class={`${styles.bar} ${styles[b.id]}`} style={{ width: pct(g.values[b.id]) }} />
                      {/* Direct label on the latest build only; the tooltip and the table carry the rest. */}
                      <Show when={b.id === 'revamp'}>
                        <span class={styles.barValue}>
                          {value(g.values[b.id])}
                          <span class={styles.delta}> {change(g.values.react, g.values.revamp)} vs React</span>
                        </span>
                      </Show>
                    </div>
                  )}
                </For>
              </div>
              <div class={styles.tip} role="presentation">
                <strong>{g.label}</strong>
                <For each={BUILDS}>
                  {(b) => (
                    <span class={styles.tipRow}>
                      <i class={`${styles.swatch} ${styles[b.id]}`} />
                      {b.short}
                      <b>{value(g.values[b.id])}</b>
                    </span>
                  )}
                </For>
              </div>
            </div>
          )}
        </For>
      </div>
    </figure>
  )
}

function Legend() {
  return (
    <ul class={styles.legend} aria-label="Builds">
      <For each={BUILDS}>
        {(b) => (
          <li>
            <i class={`${styles.swatch} ${styles[b.id]}`} />
            {b.name}
          </li>
        )}
      </For>
    </ul>
  )
}

function DataTable(props: { caption: string; unit: string; digits?: number; rows: { label: string; values: Triple }[] }) {
  return (
    <Collapsible class={styles.tableWrap} forceMount>
      <Collapsible.Trigger class={styles.tableToggle}>
        <span class={styles.tableArrow} aria-hidden="true">
          ▸
        </span>
        Show as table
      </Collapsible.Trigger>
      {/* Always in the HTML (crawlers, find-in-page, before hydration); CSS hides it when closed. */}
      <Collapsible.Content class={styles.tableContent}>
        <table class={styles.table}>
          <caption>{props.caption}</caption>
          <thead>
            <tr>
              <th scope="col">Page</th>
              <For each={BUILDS}>{(b) => <th scope="col">{b.short}</th>}</For>
              <th scope="col">Change</th>
            </tr>
          </thead>
          <tbody>
            <For each={props.rows}>
              {(r) => (
                <tr>
                  <th scope="row">{r.label}</th>
                  <For each={BUILDS}>{(b) => <td>{fmt(r.values[b.id], props.digits ?? 0)}</td>}</For>
                  <td>{change(r.values.react, r.values.revamp)}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </Collapsible.Content>
    </Collapsible>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

function Benchmark() {
  const routeGroups = (pick: (r: RouteRow) => Triple) => ROUTES.map((r) => ({ label: r.name, sub: r.route, values: pick(r) }))

  const tiles = [
    { label: 'Total download, same 7 pages', unit: 'KB', from: TOTAL_KB.react, to: TOTAL_KB.revamp, digits: 0 },
    { label: 'First paint, median page', unit: 'ms', from: medianOf((r) => r.fcp.react), to: medianOf((r) => r.fcp.revamp), digits: 0 },
    { label: 'JavaScript on the home page', unit: 'KB', from: ROUTES[0].jsKb.react, to: ROUTES[0].jsKb.revamp, digits: 0 },
    { label: 'Padel: tick a box', unit: 'ms', from: INTERACTIONS[1].median.react, to: INTERACTIONS[1].median.revamp, digits: 0 },
  ]

  return (
    <main class={styles.page}>
      <Title>Benchmark · fandok.github.io</Title>

      <header class={styles.header}>
        <p class={styles.kicker}>Before & after</p>
        <h1 class={styles.title}>How fast is this site?</h1>
        <p class={styles.lead}>
          This site moved from React + Vite to SolidStart, with every page prerendered to HTML, and then got a redesign.
          Here is what each step did to load time, download size and responsiveness on a mid-range phone.
        </p>
      </header>

      <section class={styles.tiles} aria-label="Headline numbers">
        <For each={tiles}>
          {(t) => (
            <div class={styles.tile}>
              <span class={styles.tileLabel}>{t.label}</span>
              <span class={styles.tileValue}>
                {fmt(t.to, t.digits)}
                <small> {t.unit}</small>
              </span>
              <span class={styles.tileFrom}>
                was {fmt(t.from, t.digits)} {t.unit} · <strong>{change(t.from, t.to)}</strong>
              </span>
            </div>
          )}
        </For>
      </section>

      <p class={styles.callout}>
        <strong>The redesign kept the gains.</strong> It adds a shared header and footer to every page and a richer home
        page, which cost about 4 KB in total and a few tens of milliseconds of first paint on the home page. Most other
        differences between the two SolidStart columns are within run-to-run noise.
      </p>

      <Legend />

      <section class={styles.section}>
        <h2>Loading</h2>
        <p class={styles.note}>
          First contentful paint: when the first text appears. The React build had to download and run its JavaScript
          before it could show anything; the SolidStart build sends ready-made HTML.
        </p>
        <BarChart title="First contentful paint" unit="ms" groups={routeGroups((r) => r.fcp)} />
        <DataTable caption="First contentful paint (ms)" unit="ms" rows={routeGroups((r) => r.fcp)} />

        <BarChart title="Time until the page is usable" unit="ms" groups={READY.map((r) => ({ label: r.name, values: r.ms }))} />
        <DataTable caption="Time until the page is usable (ms)" unit="ms" rows={READY.map((r) => ({ label: r.name, values: r.ms }))} />
      </section>

      <section class={styles.section}>
        <h2>Size & work</h2>
        <p class={styles.note}>JavaScript downloaded (gzipped) and main-thread script time for one cold load of each page.</p>
        <BarChart title="JavaScript downloaded" unit="KB" digits={1} groups={routeGroups((r) => r.jsKb)} />
        <DataTable caption="JavaScript downloaded (KB, gzipped)" unit="KB" digits={1} rows={routeGroups((r) => r.jsKb)} />

        <BarChart title="Script time" unit="ms" groups={routeGroups((r) => r.scriptMs)} />
        <DataTable caption="Script time (ms)" unit="ms" rows={routeGroups((r) => r.scriptMs)} />
      </section>

      <section class={styles.section}>
        <h2>Responsiveness</h2>
        <p class={styles.note}>
          Time from a tap or keystroke to the next frame on screen (median of repeated runs). Solid updates only the parts
          of the page that changed, without re-rendering whole components.
        </p>
        <BarChart
          title="Tap to next frame"
          unit="ms"
          digits={1}
          groups={INTERACTIONS.map((i) => ({ label: i.name, values: i.median }))}
        />
        <DataTable
          caption="Tap to next frame, median (ms)"
          unit="ms"
          digits={1}
          rows={INTERACTIONS.map((i) => ({ label: i.name, values: i.median }))}
        />
      </section>

      <section class={styles.section}>
        <h2>More numbers</h2>
        <div class={styles.scroll}>
          <table class={`${styles.table} ${styles.wide}`}>
            <caption>Per page, React → SolidStart → redesign</caption>
            <thead>
              <tr>
                <th scope="col">Page</th>
                <th scope="col">Blocking time (ms)</th>
                <th scope="col">JS heap (MB)</th>
              </tr>
            </thead>
            <tbody>
              <For each={ROUTES}>
                {(r) => (
                  <tr>
                    <th scope="row">{r.name}</th>
                    <td>{BUILDS.map((b) => fmt(r.tbt[b.id])).join(' → ')}</td>
                    <td>{BUILDS.map((b) => fmt(r.heapMb[b.id], 1)).join(' → ')}</td>
                  </tr>
                )}
              </For>
              <tr>
                <th scope="row">Build time (s)</th>
                <td colspan="2">{BUILDS.map((b) => fmt(median(BUILD_SECONDS[b.id]), 1)).join(' → ')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class={`${styles.section} ${styles.method}`}>
        <h2>How it was measured</h2>
        <ul>
          <li>Each build served by the same local static server that behaves like GitHub Pages (gzip on, same URLs).</li>
          <li>Headless Chromium, 390 × 844 phone viewport, CPU slowed 4×, network slowed to slow 4G (150 ms, 1.6 Mbps).</li>
          <li>Load numbers are the median of 7 cold loads (no cache, no service worker).</li>
          <li>Interactions run 20–30 times each in a desktop-sized window with the same 4× CPU slowdown; the chart shows the median.</li>
          <li>The KYC deck is a static HTML file in all three builds, so it is left out of the charts.</li>
          <li>
            The scripts are in <code>bench/</code> and the full write-up is in{' '}
            <code>docs/solidstart-migration-benchmark.md</code> in the repository.
          </li>
        </ul>
      </section>
    </main>
  )
}

export default Benchmark
