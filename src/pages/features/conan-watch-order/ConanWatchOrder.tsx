import { For, Show, createMemo, createSignal, onCleanup, onMount } from 'solid-js'
import { Title } from '@solidjs/meta'
import styles from './ConanWatchOrder.module.css'

const GUIDE_URL = 'https://dcrewatch.tumblr.com/orderguide'
const WIKI_URL = 'https://www.detectiveconanworld.com/wiki/Detective_Conan_in_Indonesia'
const JUSTWATCH_URL = 'https://www.justwatch.com/id/tv-show/detective-conan'

type Kind = 'Episodes' | 'Movies' | 'OVAs' | 'Spin-offs' | 'Specials'
type Status = 'on' | 'reported' | 'partly' | 'no'
type Range = { from: number; to: number }

type Entry = {
  kind: Kind
  title: string
  subtitle?: string
  /** Main-series episodes only. An open-ended range ends at Infinity. */
  range?: Range
  status: Status
  note?: string
  elsewhere?: string
}

const STATUSES: Status[] = ['on', 'reported', 'partly', 'no']
const KINDS: Kind[] = ['Episodes', 'Movies', 'OVAs', 'Spin-offs', 'Specials']

const STATUS_LABEL: Record<Status, string> = {
  on: 'On Netflix',
  reported: 'Reported',
  partly: 'Partly',
  no: 'Not listed',
}

const STATUS_HINT: Record<Status, string> = {
  on: 'JustWatch Indonesia shows it streaming on Netflix.',
  reported: 'The Detective Conan Wiki says Netflix Indonesia has it; JustWatch could not confirm it.',
  partly: 'Only some of these episodes are reported on Netflix Indonesia.',
  no: 'No Netflix Indonesia listing found.',
}

// Main-series episodes on Netflix Indonesia, according to the Detective Conan Wiki.
const NETFLIX_EPISODES: Range[] = [
  { from: 1, to: 520 },
  { from: 887, to: 1067 },
  { from: 1187, to: Infinity },
]

// Other places the wiki lists for Indonesia.
const OTHER_EPISODES: (Range & { service: string })[] = [
  { from: 1, to: 549, service: 'POPS (YouTube)' },
  { from: 1009, to: 1118, service: 'Vidio' },
]

function overlap(a: Range, b: Range): Range | undefined {
  const from = Math.max(a.from, b.from)
  const to = Math.min(a.to, b.to)
  return from <= to ? { from, to } : undefined
}

function overlaps(range: Range, others: Range[]): Range[] {
  return others.flatMap((o) => overlap(range, o) ?? [])
}

/** The parts of `range` that no Netflix range covers. */
function missingFromNetflix(range: Range): Range[] {
  const gaps: Range[] = []
  let next = range.from
  for (const r of overlaps(range, NETFLIX_EPISODES)) {
    if (r.from > next) gaps.push({ from: next, to: r.from - 1 })
    // Also ends open-ended ranges, where Infinity + 1 would never pass range.to.
    if (r.to >= range.to) return gaps
    next = r.to + 1
  }
  return [...gaps, { from: next, to: range.to }]
}

function formatRange(r: Range) {
  if (r.to === Infinity) return `${r.from} onwards`
  return r.from === r.to ? `${r.from}` : `${r.from}–${r.to}`
}

const formatRanges = (ranges: Range[]) => ranges.map(formatRange).join(', ')

function ep(from: number, to = from, note?: string): Entry {
  const range = { from, to }
  const missing = missingFromNetflix(range)
  const available = overlaps(range, NETFLIX_EPISODES)
  const elsewhere = OTHER_EPISODES.flatMap((o) => {
    const found = overlap(range, o)
    return found ? `${o.service}: ${formatRange(found)}` : []
  })
  return {
    kind: 'Episodes',
    title: `${from === to ? 'Episode' : 'Episodes'} ${formatRange(range)}`,
    range,
    status: missing.length === 0 ? 'reported' : available.length === 0 ? 'no' : 'partly',
    note,
    elsewhere: elsewhere.join(' · ') || undefined,
  }
}

// Movies JustWatch Indonesia shows on Netflix. The wiki lists 1–26, so the rest of those are "reported".
const CONFIRMED_MOVIES = new Set([1, 2, 3, 4, 6, 10, 13, 14, 16, 17, 18, 19, 20, 24, 25, 26])
const LAST_REPORTED_MOVIE = 26

function movie(n: number, subtitle: string, extra: Pick<Entry, 'note' | 'elsewhere'> = {}): Entry {
  const status = CONFIRMED_MOVIES.has(n) ? 'on' : n <= LAST_REPORTED_MOVIE ? 'reported' : 'no'
  return { kind: 'Movies', title: `Movie ${n}`, subtitle, status, ...extra }
}

const ova = (n: number, subtitle: string, note?: string): Entry => ({
  kind: 'OVAs',
  title: `OVA ${n}`,
  subtitle,
  status: 'no',
  note,
})

const special = (title: string, subtitle?: string, extra: Pick<Entry, 'note' | 'elsewhere'> = {}): Entry => ({
  kind: 'Specials',
  title,
  subtitle,
  status: 'no',
  ...extra,
})

const spinOff = (title: string, status: Status = 'no', extra: Pick<Entry, 'subtitle' | 'note' | 'elsewhere'> = {}): Entry => ({
  kind: 'Spin-offs',
  title,
  status,
  ...extra,
})

const numbered = (from: number, to: number) => `${from === to ? 'episode' : 'episodes'} ${formatRange({ from, to })}`
const drama = (from: number, to = from) => special(`Live-action drama, ${numbered(from, to)}`)
const kaitoSpecial = (from: number, to = from) => spinOff(`Magic Kaito Special ${formatRange({ from, to })}`)
const kaito1412 = (from: number, to = from) =>
  spinOff(`Magic Kaito 1412, ${numbered(from, to)}`, 'no', { elsewhere: 'Crunchyroll' })
const teaTime = (from: number, to = from) => spinOff(`Zero’s Tea Time, ${numbered(from, to)}`, 'on')
const hanzawa = (from: number, to = from) => spinOff(`The Culprit Hanzawa, ${numbered(from, to)}`, 'on')

const MOVIE_21_NOTE = 'The guide deliberately places Movie 21 after episode 855, and 855 after 874.'

const entries: Entry[] = [
  ep(1, 54),
  movie(1, 'The Time-Bombed Skyscraper'),
  ep(55, 97),
  movie(2, 'The Fourteenth Target'),
  ep(98, 128),
  spinOff('Short Stories 1–3', 'no', {
    subtitle: 'Wait for Me, Wandering Red Butterfly, Santa Claus of Summer',
    note: 'Not Conan stories, but animated versions of other Gosho Aoyama works.',
  }),
  ep(129, 140),
  movie(3, 'The Last Wizard of the Century'),
  ep(141, 173),
  spinOff('Short Stories 4–7', 'no', { subtitle: 'Detective George, Ten Planets, Play It Again, Making of Conan' }),
  ep(174, 186),
  ova(2, '16 Suspects!?', 'Placed before Movie 4, which drinks a wine from the collection shown here.'),
  movie(4, 'Captured in Her Eyes'),
  ep(187, 208),
  ova(1, 'Conan vs. Kid vs. Yaiba - The Grand Battle for the Treasure Sword!'),
  ep(209, 231),
  movie(5, 'Countdown to Heaven'),
  ep(232, 275),
  movie(6, 'The Phantom of Baker Street'),
  ep(276, 313),
  ova(3, 'Conan, Heiji, and the Vanished Boy'),
  ep(314, 315),
  movie(7, 'Crossroad in the Ancient Capital'),
  ep(316, 353),
  ova(4, 'Conan, Kid, and the Crystal Mother'),
  ep(354, 356),
  movie(8, 'Magician of the Silver Sky'),
  ep(357, 391),
  ova(5, 'The Target is Kogoro!! The Detective Boys’ Secret Report'),
  ep(392, 396),
  movie(9, 'Strategy Above the Depths'),
  ep(397, 433),
  ova(6, 'Follow the Vanished Diamond! Conan and Heiji vs. Kid!'),
  ep(434),
  movie(10, 'The Private Eyes’ Requiem'),
  ep(435, 452),
  special('Drama Special 1', 'A Challenge Letter to Shin’ichi Kudo ~Prologue Until Goodbye~'),
  ep(453, 468),
  ova(7, 'A Challenge from Agasa! Agasa vs. Conan and the Detective Boys'),
  ep(469, 470),
  movie(11, 'Jolly Roger in the Deep Azure', {
    note: 'Sources disagree: the wiki lists it on Netflix, JustWatch says it is not streaming in Indonesia.',
  }),
  ep(471, 490),
  special('Drama Special 2', 'Shin’ichi Kudo Returns! ~Confrontation with the Black Organization~'),
  ep(491, 504),
  ova(8, 'The Casebook of Female High School Detective Sonoko Suzuki'),
  special('Magic File 2', 'Shin’ichi Kudo, The Case of the Mysterious Wall and the Black Lab'),
  movie(12, 'Full Score of Fear'),
  ep(505, 529),
  special('Lupin III vs. Detective Conan', 'TV special', { elsewhere: 'Crunchyroll' }),
  ova(9, 'The Stranger from Ten Years Later'),
  ep(530, 531),
  special('Magic File 3', 'Shin’ichi and Ran, Memories of Mahjong Tiles and Tanabata'),
  movie(13, 'The Raven Chaser'),
  ep(532, 570),
  ova(10, 'Kid in Trap Island'),
  kaitoSpecial(1),
  movie(14, 'The Lost Ship in the Sky'),
  special('Magic File 4', 'The Osaka Okonomiyaki Odyssey'),
  ep(571, 610),
  special('Detective Conan vs. Wooo 1'),
  special('Detective Conan vs. Wooo 2'),
  ova(11, 'A Secret Order from London'),
  special('Drama Special 3', 'A Challenge Letter to Shin’ichi Kudo ~The Mystery of the Legendary Bird~'),
  ep(611, 613),
  movie(15, 'Quarter of Silence'),
  special('Magic File 5', 'Niigata ~ Tokyo Souvenir Capriccio'),
  ep(614, 623),
  drama(1, 2),
  ep(624),
  drama(3),
  ep(625, 626),
  kaitoSpecial(2, 3),
  drama(4, 7),
  ep(627, 628),
  drama(8, 9),
  ep(629, 630),
  drama(10, 11),
  ep(631),
  kaitoSpecial(4),
  drama(12, 13),
  ep(632, 634),
  kaitoSpecial(5),
  ep(635, 641),
  kaitoSpecial(6),
  ep(642, 651),
  ova(12, 'The Miracle of Excalibur'),
  special('Bonus File', 'Flower of Fantasista'),
  movie(16, 'The Eleventh Striker'),
  special('Drama Special 4', 'Shin’ichi Kudo and the Kyoto Shinsengumi Murder Case'),
  ep(652, 666),
  kaitoSpecial(7, 8),
  ep(667, 670),
  kaitoSpecial(9),
  ep(671, 674),
  kaitoSpecial(10),
  ep(675, 680),
  kaitoSpecial(11, 12),
  ep(681, 694),
  movie(17, 'Private Eye in the Distant Sea'),
  ep(695, 721),
  special('Lupin III vs. Detective Conan: The Movie'),
  ep(722, 735),
  movie(18, 'Dimensional Sniper'),
  ep(736, 753),
  kaito1412(1),
  ep(754, 756),
  kaito1412(2, 4),
  ep(757, 758),
  kaito1412(5, 6),
  ep(759, 760),
  kaito1412(7, 8),
  ep(761, 762),
  kaito1412(9, 11),
  special('The Disappearance of Conan Edogawa', 'The Worst Two Days in History'),
  kaito1412(12),
  special('Happy New Year, Kogoro Mouri', 'Fugitive: Kogoro Mouri'),
  ep(763, 764),
  kaito1412(13, 14),
  ep(765, 766),
  kaito1412(15, 16),
  ep(767),
  kaito1412(17, 18),
  ep(768),
  kaito1412(19),
  ep(769),
  kaito1412(20),
  ep(770, 771),
  kaito1412(21, 22),
  ep(772, 773),
  kaito1412(23, 24),
  ep(774),
  movie(19, 'Sunflowers of Inferno'),
  ep(775, 813),
  movie(20, 'The Darkest Nightmare'),
  ep(814, 844),
  special('Episode “One”', 'The Great Detective Who Shrank', { elsewhere: 'Crunchyroll' }),
  ep(845, 854),
  ep(856, 874),
  ep(855, 855, MOVIE_21_NOTE),
  movie(21, 'Crimson Love Letter'),
  ep(875, 898),
  movie(22, 'Zero the Enforcer'),
  ep(899, 936),
  movie(23, 'The Fist of Blue Sapphire'),
  ep(937, 1002),
  movie(24, 'The Scarlet Bullet'),
  ep(1003, 1038),
  teaTime(1, 2),
  ep(1039),
  movie(25, 'The Bride of Halloween'),
  teaTime(3),
  ep(1040),
  teaTime(4),
  ep(1041),
  teaTime(5),
  ep(1042),
  teaTime(6),
  ep(1043, 1058),
  hanzawa(1),
  ep(1059),
  hanzawa(2),
  ep(1060),
  hanzawa(3, 4),
  ep(1061),
  hanzawa(5),
  ep(1062),
  hanzawa(6),
  ep(1063),
  hanzawa(7),
  ep(1064),
  hanzawa(8),
  ep(1065),
  hanzawa(9),
  ep(1066),
  hanzawa(10, 12),
  ep(1067, 1080),
  movie(26, 'Black Iron Submarine'),
  ep(1081, 1120),
  movie(27, 'The Million-dollar Pentagram', { elsewhere: 'Catchplay+' }),
  ep(1121, 1158),
  movie(28, 'One-eyed Flashback', { elsewhere: 'Catchplay+' }),
  ep(1159, 1196),
  movie(29, 'Fallen Angel of the Highway', { note: 'Opened in Indonesian cinemas on 9 September 2026.' }),
  ep(1197, 1202),
  special('Star Detective Precure!, episode 18'),
  special('The Gold-Star Answer'),
  ep(1203, 1213),
  special('The Counterfeit Case of Ultra 30'),
  ep(1214, Infinity),
]

type Step = { entry: Entry; step: number }

const steps: Step[] = entries.map((entry, i) => ({ entry, step: i + 1 }))
const isOngoing = (entry: Entry) => entry.range?.to === Infinity
// The open-ended last step can never be finished, so it doesn't count towards the total.
const finishableSteps = steps.filter(({ entry }) => !isOngoing(entry))
const statusCount = (s: Status) => entries.filter((e) => e.status === s).length
const movieCount = (s: Status) => entries.filter((e) => e.kind === 'Movies' && e.status === s).length

// ─── Progress ───────────────────────────────────────────────────────────────

const PROGRESS_KEY = 'conan-watch-order:v1:progress'
/** Keeps a typo or a damaged save from creating a huge episode list. */
const MAX_EPISODE = 3000

/**
 * Episodes are stored by number and everything else by title, not by step,
 * so saved progress survives changes to the order or to how episodes are grouped.
 * Renaming an extra, or regrouping one with a range in its title, loses its tick.
 */
type Progress = { episodes: ReadonlySet<number>; extras: ReadonlySet<string> }

const NO_PROGRESS: Progress = { episodes: new Set(), extras: new Set() }

const isEpisode = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= MAX_EPISODE

function parseProgress(raw: string | null): Progress {
  try {
    const saved = JSON.parse(raw ?? '{}')
    return {
      episodes: new Set(Array.isArray(saved?.episodes) ? saved.episodes.filter(isEpisode) : []),
      extras: new Set(Array.isArray(saved?.extras) ? saved.extras.filter((t: unknown) => typeof t === 'string') : []),
    }
  } catch {
    return NO_PROGRESS
  }
}

const serializeProgress = (p: Progress) => JSON.stringify({ episodes: [...p.episodes], extras: [...p.extras] })

function firstUnwatched(range: Range, watched: ReadonlySet<number>): number | undefined {
  for (let n = range.from; n <= range.to; n++) if (!watched.has(n)) return n
  return undefined
}

function watchedIn(range: Range, watched: ReadonlySet<number>): number {
  let count = 0
  for (const n of watched) if (n >= range.from && n <= range.to) count++
  return count
}

const isDone = (entry: Entry, p: Progress) =>
  entry.range ? firstUnwatched(entry.range, p.episodes) === undefined : p.extras.has(entry.title)

/** Marks a whole step as watched or not watched. */
function withStep(p: Progress, entry: Entry, watched: boolean): Progress {
  const { range, title } = entry
  if (range) {
    const episodes = new Set([...p.episodes].filter((n) => n < range.from || n > range.to))
    if (watched) for (let n = range.from; n <= range.to; n++) episodes.add(n)
    return { ...p, episodes }
  }
  const extras = new Set(p.extras)
  if (watched) extras.add(title)
  else extras.delete(title)
  return { ...p, extras }
}

/**
 * Moves progress to `episode` in guide order: later episodes become unwatched, so a wrong number can be corrected.
 * Movies and extras are only ever added, and only if asked.
 */
function withEverythingUpTo(p: Progress, episode: number, includeExtras: boolean): Progress {
  const episodes = new Set<number>()
  const extras = new Set(p.extras)
  for (const { range, title } of entries) {
    if (!range) {
      if (includeExtras) extras.add(title)
      continue
    }
    const isLast = episode >= range.from && episode <= range.to
    for (let n = range.from; n <= (isLast ? episode : range.to); n++) episodes.add(n)
    if (isLast) break
  }
  return { episodes, extras }
}

function ConanWatchOrder() {
  const [progress, setProgress] = createSignal<Progress>(NO_PROGRESS)
  const [previous, setPrevious] = createSignal<Progress>()
  const [ready, setReady] = createSignal(false)
  const [saveFailed, setSaveFailed] = createSignal(false)
  const [hideWatched, setHideWatched] = createSignal(false)
  const [status, setStatus] = createSignal<Status>()
  const [kind, setKind] = createSignal<Kind>()

  onMount(() => {
    try {
      setProgress(parseProgress(localStorage.getItem(PROGRESS_KEY)))
    } catch {
      setSaveFailed(true)
    }
    setReady(true)

    // Follow changes made in another tab, so this one doesn't overwrite them later.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== PROGRESS_KEY && e.key !== null) return
      setProgress(parseProgress(e.key === null ? null : e.newValue))
      setPrevious(undefined)
    }
    window.addEventListener('storage', onStorage)
    onCleanup(() => window.removeEventListener('storage', onStorage))
  })

  const save = (next: Progress) => {
    setProgress(next)
    try {
      localStorage.setItem(PROGRESS_KEY, serializeProgress(next))
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }
  const change = (next: Progress) => {
    setPrevious(progress())
    save(next)
  }
  const undo = () => {
    const before = previous()
    if (!before) return
    setPrevious(undefined)
    save(before)
  }

  const doneSteps = createMemo(
    () => new Set(steps.filter(({ entry }) => isDone(entry, progress())).map(({ step }) => step)),
  )
  const hasProgress = () => progress().episodes.size > 0 || progress().extras.size > 0
  const percent = () => (doneSteps().size / finishableSteps.length) * 100

  // The ongoing last step always has an unwatched episode, so there is always something next.
  const next = createMemo(() => {
    const current = steps.find(({ step }) => !doneSteps().has(step)) ?? steps[steps.length - 1]
    const { entry } = current
    const episode = entry.range && firstUnwatched(entry.range, progress().episodes)
    if (episode === undefined) return { ...current, episode, title: entry.title, detail: entry.subtitle, status: entry.status }
    return {
      ...current,
      episode,
      title: `Episode ${episode}`,
      detail: entry.range!.from === entry.range!.to ? undefined : `From ${entry.title.toLowerCase()}`,
      // A partly listed step still has a definite answer for a single episode.
      status: ep(episode).status,
    }
  })
  const watchNext = () => {
    const { entry, episode } = next()
    const p = progress()
    change(episode === undefined ? withStep(p, entry, true) : { ...p, episodes: new Set(p.episodes).add(episode) })
  }

  const catchUp = (e: SubmitEvent & { currentTarget: HTMLFormElement }) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const episode = Number(form.get('episode'))
    if (!isEpisode(episode)) return
    change(withEverythingUpTo(progress(), episode, form.has('extras')))
    e.currentTarget.reset()
  }

  const visible = createMemo(() =>
    steps.filter(
      ({ entry, step }) =>
        (!status() || entry.status === status()) &&
        (!kind() || entry.kind === kind()) &&
        !(hideWatched() && doneSteps().has(step)),
    ),
  )
  const filtered = () => status() !== undefined || kind() !== undefined || hideWatched()
  const reset = () => {
    setStatus(undefined)
    setKind(undefined)
    setHideWatched(false)
  }
  const tick = (entry: Entry, step: number, watched: boolean) => {
    const rows = visible()
    const after = rows[rows.findIndex((row) => row.step === step) + 1]
    change(withStep(progress(), entry, watched))
    // With watched steps hidden, the ticked row is gone: keep keyboard users where they were.
    if (hideWatched() && watched && after) document.getElementById(`watched-${after.step}`)?.focus({ preventScroll: true })
  }
  const showNextInList = () => {
    // The step may be filtered out; Solid updates the list before the scroll below.
    if (!visible().some(({ step }) => step === next().step)) reset()
    document.getElementById(`step-${next().step}`)?.scrollIntoView({ block: 'center' })
  }

  return (
    <main class={styles.page}>
      <Title>Detective Conan Watch Order · Netflix Indonesia</Title>

      <header class={styles.header}>
        <p class={styles.label}>Watch guide</p>
        <h1 class={styles.title}>Detective Conan Watch Order</h1>
        <p class={styles.subtitle}>
          Episodes, movies and specials in release order, checked against Netflix Indonesia. The order is by{' '}
          <a href={GUIDE_URL}>dcrewatch</a> (updated 29 April 2026).
        </p>
      </header>

      <section class={styles.progress} aria-label="Your progress">
        <div class={styles.next}>
          <div class={styles.nextBody} aria-live="polite">
            <p class={styles.label}>Next up</p>
            <h2 class={styles.nextTitle}>{next().title}</h2>
            <Show when={next().detail}>
              <p>{next().detail}</p>
            </Show>
            <span class={`${styles.badge} ${styles[next().status]}`}>
              {next().status === 'no' ? 'Not listed on Netflix' : next().status === 'on' ? 'On Netflix' : 'Reported on Netflix'}
            </span>
          </div>
          <div class={styles.nextActions}>
            <button type="button" class={styles.primary} disabled={!ready()} onClick={watchNext}>
              Mark as watched
            </button>
            <button type="button" class={styles.linkButton} onClick={showNextInList}>
              Show in list
            </button>
          </div>
        </div>

        <div
          class={styles.bar}
          role="progressbar"
          aria-label="Steps finished"
          aria-valuemin={0}
          aria-valuemax={finishableSteps.length}
          aria-valuenow={doneSteps().size}
        >
          <div class={styles.barFill} style={{ width: `${percent()}%` }} />
        </div>
        <p class={styles.summary}>
          <span>
            {doneSteps().size} of {finishableSteps.length} steps finished · {progress().episodes.size}{' '}
            {progress().episodes.size === 1 ? 'episode' : 'episodes'} watched
          </span>
          <Show when={previous()}>
            <button type="button" class={styles.linkButton} onClick={undo}>
              Undo
            </button>
          </Show>
          <Show when={hasProgress()}>
            <button type="button" class={styles.linkButton} onClick={() => change(NO_PROGRESS)}>
              Clear progress
            </button>
          </Show>
        </p>

        <details class={styles.catchUp}>
          <summary>Already started?</summary>
          <form onSubmit={catchUp}>
            <label>
              I’ve watched up to episode{' '}
              <input
                class={styles.episodeInput}
                type="number"
                name="episode"
                inputmode="numeric"
                min={1}
                max={MAX_EPISODE}
                required
              />
            </label>
            <label class={styles.checkLabel}>
              <input type="checkbox" name="extras" checked /> Also mark the movies and extras before it
            </label>
            <button type="submit" class={styles.primary} disabled={!ready()}>
              Update progress
            </button>
          </form>
        </details>
        <p class={styles.note} role="status">
          {saveFailed()
            ? 'This browser is blocking storage, so your progress will be lost when you close the page.'
            : 'Progress is saved in this browser only.'}
        </p>
      </section>

      <section class={styles.overview} aria-label="Netflix Indonesia summary">
        <h2>On Netflix Indonesia</h2>
        <dl>
          <div>
            <dt>Episodes</dt>
            <dd>{formatRanges(NETFLIX_EPISODES)} (reported)</dd>
          </div>
          <div>
            <dt>Movies</dt>
            <dd>
              {movieCount('on')} confirmed, {movieCount('reported')} more reported, {movieCount('no')} not listed
            </dd>
          </div>
          <div>
            <dt>Spin-offs</dt>
            <dd>Zero’s Tea Time and The Culprit Hanzawa</dd>
          </div>
        </dl>
        <p class={styles.checked}>
          Checked 23 December 2026. Catalogues change, so search the title in your own Netflix app before you plan around
          it.
        </p>
      </section>

      <section class={styles.controls} aria-label="Filters">
        <div class={styles.chips} role="group" aria-label="Netflix status" data-active={status() ? '' : undefined}>
          <For each={STATUSES}>
            {(s) => (
              <button
                type="button"
                class={`${styles.chip} ${styles[s]}`}
                aria-pressed={status() === s}
                title={STATUS_HINT[s]}
                onClick={() => setStatus(status() === s ? undefined : s)}
              >
                {STATUS_LABEL[s]} <span class={styles.count}>{statusCount(s)}</span>
              </button>
            )}
          </For>
        </div>
        <div class={styles.chips} role="group" aria-label="Type">
          <For each={KINDS}>
            {(k) => (
              <button
                type="button"
                class={`${styles.chip} ${styles.kindChip}`}
                aria-pressed={kind() === k}
                onClick={() => setKind(kind() === k ? undefined : k)}
              >
                {k}
              </button>
            )}
          </For>
        </div>
        <label class={styles.checkLabel}>
          <input type="checkbox" checked={hideWatched()} onChange={(e) => setHideWatched(e.currentTarget.checked)} />
          Hide watched
        </label>
        <p class={styles.summary} aria-live="polite">
          Showing {visible().length} of {entries.length} steps
          <Show when={filtered()}>
            <button type="button" class={styles.linkButton} onClick={reset}>
              Clear filters
            </button>
          </Show>
        </p>
      </section>

      <Show when={visible().length > 0} fallback={<p class={styles.empty}>Nothing matches these filters.</p>}>
        <ol class={styles.list}>
          <For each={visible()}>
            {({ entry, step }) => (
              <li class={styles.row} id={`step-${step}`} value={step} data-done={doneSteps().has(step) ? '' : undefined}>
                <Show when={!isOngoing(entry)} fallback={<span />}>
                  <input
                    type="checkbox"
                    id={`watched-${step}`}
                    class={styles.check}
                    disabled={!ready()}
                    checked={doneSteps().has(step)}
                    onChange={(e) => tick(entry, step, e.currentTarget.checked)}
                  />
                </Show>
                <span class={styles.step} aria-hidden="true">
                  {step}
                </span>
                <div class={styles.body}>
                  <p class={styles.entryTitle} data-kind={entry.kind}>
                    <Show when={!isOngoing(entry)} fallback={entry.title}>
                      <label for={`watched-${step}`}>{entry.title}</label>
                    </Show>
                  </p>
                  <Show when={entry.range && !doneSteps().has(step) && watchedIn(entry.range, progress().episodes)}>
                    {(count) => (
                      <p class={styles.partial}>
                        {count()}
                        {isOngoing(entry) ? '' : ` of ${entry.range!.to - entry.range!.from + 1}`} watched
                      </p>
                    )}
                  </Show>
                  <Show when={entry.subtitle}>
                    <p>{entry.subtitle}</p>
                  </Show>
                  <Show when={entry.status === 'partly' && entry.range}>
                    {(range) => (
                      <p>
                        Reported: {formatRanges(overlaps(range(), NETFLIX_EPISODES))}. Not listed:{' '}
                        {formatRanges(missingFromNetflix(range()))}.
                      </p>
                    )}
                  </Show>
                  <Show when={entry.elsewhere}>
                    <p>Elsewhere: {entry.elsewhere}</p>
                  </Show>
                  <Show when={entry.note}>
                    <p class={styles.note}>{entry.note}</p>
                  </Show>
                </div>
                <span class={`${styles.badge} ${styles[entry.status]}`}>{STATUS_LABEL[entry.status]}</span>
              </li>
            )}
          </For>
        </ol>
      </Show>

      <section class={styles.about}>
        <h2>How this was checked</h2>
        <dl>
          <For each={STATUSES}>
            {(s) => (
              <div>
                <dt>
                  <span class={`${styles.badge} ${styles[s]}`}>{STATUS_LABEL[s]}</span>
                </dt>
                <dd>{STATUS_HINT[s]}</dd>
              </div>
            )}
          </For>
        </dl>
        <ul>
          <li>
            Confirmed titles come from <a href={JUSTWATCH_URL}>JustWatch Indonesia</a>, last updated there on 21–23
            December 2026. It confirms the series is on Netflix, but not which episodes.
          </li>
          <li>
            Episode ranges, reported movies, POPS and Vidio come from the{' '}
            <a href={WIKI_URL}>Detective Conan Wiki</a>, last edited on 25 August 2026.
          </li>
          <li>Crunchyroll listings on JustWatch date from July 2025, so they may be out of date.</li>
          <li>Netflix’s own Indonesian catalogue could not be checked directly.</li>
          <li>
            OVAs, dramas and other extras are marked “Not listed” because no listing turned up, not because each one was
            ruled out.
          </li>
          <li>
            The guide leaves out Magic File 1, the compilation movies and two recap specials, which have little or no new
            footage.
          </li>
        </ul>
      </section>
    </main>
  )
}

export default ConanWatchOrder
