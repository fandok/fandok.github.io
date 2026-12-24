import { For, Index, Show, createMemo, createSignal, onCleanup, onMount, untrack } from 'solid-js'
import { Title } from '@solidjs/meta'
import {
  MAX_PLAYERS,
  MAX_ROUNDS,
  MIN_PLAYERS,
  buildRounds,
  extraRound,
  fullRotation,
  maxCourts,
  suggestedRounds,
} from './schedule'
import type { Match, Pair, Round } from './schedule'
import styles from './PadelAmericano.module.css'

const POINT_OPTIONS = [12, 16, 20, 21, 24, 32]
const DEFAULT_POINTS = 24
const MAX_NAME_LENGTH = 24

/** `score` is what pair A won; pair B gets the rest of the match's points. */
type ScoredMatch = Match & { score: number | null }
type ScoredRound = Omit<Round, 'matches'> & { matches: ScoredMatch[] }

type Tournament = {
  players: string[]
  courts: number
  points: number
  /** Whether resting earns half a match's points, so players with fewer games can be compared. */
  restPoints: boolean
  rounds: ScoredRound[]
}

type Standing = {
  name: string
  rank: number
  points: number
  played: number
  won: number
  drawn: number
  lost: number
  diff: number
}

const unscored = (round: Round): ScoredRound => ({
  ...round,
  matches: round.matches.map((m) => ({ ...m, score: null })),
})

const isRoundDone = (round: ScoredRound) => round.matches.every((m) => m.score !== null)

function standings({ players, points, restPoints, rounds }: Tournament): Standing[] {
  const rows = players.map((name) => ({ name, rank: 0, points: 0, played: 0, won: 0, drawn: 0, lost: 0, diff: 0 }))
  for (const round of rounds) {
    for (const { a, b, score } of round.matches) {
      if (score === null) continue
      const sides: [Pair, number][] = [
        [a, score],
        [b, points - score],
      ]
      for (const [pair, own] of sides) {
        const diff = own - (points - own)
        for (const p of pair) {
          const row = rows[p]
          row.points += own
          row.played++
          row.diff += diff
          if (diff > 0) row.won++
          else if (diff < 0) row.lost++
          else row.drawn++
        }
      }
    }
    // Only once the round is over, so resting players don't jump ahead while others are still on court.
    if (restPoints && isRoundDone(round)) for (const p of round.rests) rows[p].points += points / 2
  }
  const order = (x: Standing, y: Standing) => y.points - x.points || y.won - x.won || y.diff - x.diff
  rows.sort((x, y) => order(x, y) || x.name.localeCompare(y.name))
  rows.forEach((row, i) => {
    row.rank = i > 0 && order(rows[i - 1], row) === 0 ? rows[i - 1].rank : i + 1
  })
  return rows
}

/** One name per line. Accepts lists pasted from a chat, such as "1. Andi" or "- Budi". */
const parseNames = (text: string) =>
  text
    .split('\n')
    .map((line) => line.replace(/^\s*(?:\d+\s*[.)]|[-•*])\s*/, '').trim())
    .filter(Boolean)

function namesError(names: string[]): string | undefined {
  const seen = new Set<string>()
  for (const name of names) {
    if (name.length > MAX_NAME_LENGTH) return `“${name.slice(0, MAX_NAME_LENGTH)}…” is too long. Use ${MAX_NAME_LENGTH} characters or fewer.`
    const key = name.toLowerCase()
    if (seen.has(key)) return `“${name}” is on the list twice. Give each player a different name.`
    seen.add(key)
  }
  if (names.length > MAX_PLAYERS) return `That’s ${names.length} players. The most is ${MAX_PLAYERS}.`
  return undefined
}

const oneToN = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`)

// ─── Storage ────────────────────────────────────────────────────────────────

const TOURNAMENT_KEY = 'padel-americano:v1:tournament'
const NAMES_KEY = 'padel-americano:v1:names'

const isInt = (v: unknown, min: number, max: number): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max

/** Returns undefined for anything the page could not safely show. */
function parseTournament(raw: string | null): Tournament | undefined {
  if (!raw) return undefined
  try {
    const t = JSON.parse(raw) as Tournament
    const count = t.players.length
    const validRound = (round: ScoredRound) => {
      const everyone = [...round.rests, ...round.matches.flatMap((m) => [...m.a, ...m.b])]
      return (
        round.matches.length === t.courts &&
        round.matches.every(
          (m) => m.a.length === 2 && m.b.length === 2 && (m.score === null || isInt(m.score, 0, t.points)),
        ) &&
        everyone.length === count &&
        new Set(everyone).size === count &&
        everyone.every((p) => isInt(p, 0, count - 1))
      )
    }
    const valid =
      isInt(count, MIN_PLAYERS, MAX_PLAYERS) &&
      t.players.every((name) => typeof name === 'string') &&
      isInt(t.courts, 1, maxCourts(count)) &&
      POINT_OPTIONS.includes(t.points) &&
      typeof t.restPoints === 'boolean' &&
      t.rounds.length > 0 &&
      t.rounds.every(validRound)
    return valid ? t : undefined
  } catch {
    return undefined
  }
}

// ─── Page ───────────────────────────────────────────────────────────────────

function PadelAmericano() {
  const [ready, setReady] = createSignal(false)
  const [saveFailed, setSaveFailed] = createSignal(false)
  const [names, setNames] = createSignal('')
  const [tournament, setTournament] = createSignal<Tournament>()

  const write = (key: string, value: string | undefined) => {
    try {
      if (value === undefined) localStorage.removeItem(key)
      else localStorage.setItem(key, value)
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }
  const saveNames = (text: string) => {
    setNames(text)
    write(NAMES_KEY, text)
  }
  const saveTournament = (next: Tournament | undefined) => {
    setTournament(next)
    write(TOURNAMENT_KEY, next && JSON.stringify(next))
  }

  onMount(() => {
    const load = () => {
      try {
        setNames(localStorage.getItem(NAMES_KEY) ?? '')
        setTournament(parseTournament(localStorage.getItem(TOURNAMENT_KEY)))
      } catch {
        setSaveFailed(true)
      }
    }
    load()
    setReady(true)

    // Follow changes made in another tab, so this one doesn't overwrite them later.
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === NAMES_KEY || e.key === TOURNAMENT_KEY) load()
    }
    window.addEventListener('storage', onStorage)
    onCleanup(() => window.removeEventListener('storage', onStorage))
  })

  const startOver = () => {
    if (!window.confirm('Start over? This deletes the rounds and scores. The player names stay.')) return
    saveTournament(undefined)
    window.scrollTo({ top: 0 })
  }

  return (
    <main class={styles.page}>
      <Title>Padel Americano organizer · fandok</Title>

      <header class={styles.header}>
        <p class={styles.kicker}>Padel</p>
        <h1 class={styles.title}>Americano organizer</h1>
        <Show when={!tournament()}>
          <p class={styles.lead}>
            Partners change every round, and every point counts for you alone. Add the players and get a fair schedule
            with a live leaderboard.
          </p>
        </Show>
      </header>

      {/* Keyed on whether one exists, not on its content: typing a score must not rebuild the page. */}
      <Show
        when={tournament()}
        fallback={<Setup ready={ready()} names={names()} onNames={saveNames} onStart={saveTournament} />}
      >
        {(t) => <Play tournament={t()} onChange={saveTournament} onStartOver={startOver} />}
      </Show>

      <p class={styles.note} role="status">
        {saveFailed()
          ? 'This browser is blocking storage, so everything will be lost when you close or refresh the page.'
          : 'Names and scores are saved in this browser only.'}
      </p>
    </main>
  )
}

function Setup(props: {
  ready: boolean
  names: string
  onNames: (text: string) => void
  onStart: (tournament: Tournament) => void
}) {
  const [courtsChoice, setCourtsChoice] = createSignal<number>()
  const [roundsChoice, setRoundsChoice] = createSignal<number>()
  const [points, setPoints] = createSignal(DEFAULT_POINTS)
  const [restPoints, setRestPoints] = createSignal(true)

  const players = createMemo(() => parseNames(props.names))
  const count = () => players().length
  const error = createMemo(() => namesError(players()))
  const valid = () => props.ready && !error() && count() >= MIN_PLAYERS

  // Keep the menus usable while the list is still being typed.
  const courtLimit = createMemo(() => maxCourts(Math.min(count(), MAX_PLAYERS)))
  const courts = () => Math.min(courtsChoice() ?? courtLimit(), courtLimit())
  const suggested = createMemo(() => suggestedRounds(Math.max(MIN_PLAYERS, Math.min(count(), MAX_PLAYERS)), courts()))
  const rounds = () => roundsChoice() ?? suggested()
  const resting = () => count() - courts() * 4

  const summary = () => {
    const seats = rounds() * courts() * 4
    const [least, most] = [Math.floor(seats / count()), Math.ceil(seats / count())]
    const games = least === most ? plural(least, 'game') : `${least}–${most} games`
    const rest = resting() > 0 ? `, ${resting()} resting each round` : ''
    const full = fullRotation(count(), courts()) === rounds() ? ' Everyone partners everyone once.' : ''
    return `${count()} players, ${games} each${rest}.${full}`
  }

  const start = (e: SubmitEvent) => {
    e.preventDefault()
    if (!valid()) return
    props.onStart({
      players: players(),
      courts: courts(),
      points: points(),
      restPoints: resting() > 0 && restPoints(),
      rounds: buildRounds(count(), courts(), rounds()).map(unscored),
    })
    window.scrollTo({ top: 0 })
  }

  return (
    <form class={styles.setup} onSubmit={start}>
      <label class={styles.field}>
        Players, one per line
        <textarea
          rows={8}
          placeholder={'Andi\nBudi\nCitra\nDewi'}
          autocomplete="off"
          spellcheck={false}
          disabled={!props.ready}
          value={props.names}
          onInput={(e) => {
            const before = count()
            props.onNames(e.currentTarget.value)
            // A round count picked for another group size no longer means much.
            if (count() !== before) setRoundsChoice(undefined)
          }}
        />
      </label>

      <div class={styles.controls}>
        <label class={styles.field}>
          Courts
          <select
            disabled={!props.ready}
            onChange={(e) => {
              setCourtsChoice(Number(e.currentTarget.value))
              setRoundsChoice(undefined)
            }}
          >
            <For each={oneToN(courtLimit())}>
              {(n) => (
                <option value={n} selected={n === courts()}>
                  {n}
                </option>
              )}
            </For>
          </select>
        </label>
        <label class={styles.field}>
          Points per match
          <select disabled={!props.ready} onChange={(e) => setPoints(Number(e.currentTarget.value))}>
            <For each={POINT_OPTIONS}>
              {(n) => (
                <option value={n} selected={n === points()}>
                  {n}
                </option>
              )}
            </For>
          </select>
        </label>
        <label class={styles.field}>
          Rounds
          <select disabled={!props.ready} onChange={(e) => setRoundsChoice(Number(e.currentTarget.value))}>
            <For each={oneToN(MAX_ROUNDS)}>
              {(n) => (
                <option value={n} selected={n === rounds()}>
                  {n}
                  {n === suggested() ? ' (suggested)' : ''}
                </option>
              )}
            </For>
          </select>
        </label>
      </div>

      <Show when={count() >= MIN_PLAYERS && resting() > 0}>
        <label class={styles.check}>
          <input type="checkbox" checked={restPoints()} onChange={(e) => setRestPoints(e.currentTarget.checked)} />
          Resting players get half the points ({points() / 2})
        </label>
      </Show>

      <p class={error() ? styles.error : styles.summary} role="status">
        {error() ??
          (count() < MIN_PLAYERS ? `Add at least ${MIN_PLAYERS} players (${count()} so far).` : summary())}
      </p>

      <button type="submit" class={styles.primary} disabled={!valid()}>
        Create schedule
      </button>
    </form>
  )
}

function Play(props: { tournament: Tournament; onChange: (next: Tournament) => void; onStartOver: () => void }) {
  // Open where play left off. Read once: scoring must not switch rounds by itself.
  const startAt = untrack(() => {
    const open = props.tournament.rounds.findIndex((r) => !isRoundDone(r))
    return open === -1 ? props.tournament.rounds.length - 1 : open
  })
  const [selected, setSelected] = createSignal(startAt)
  const [shareStatus, setShareStatus] = createSignal('')

  const rounds = () => props.tournament.rounds
  // Another tab may have replaced the tournament with a shorter one.
  const current = () => Math.min(selected(), rounds().length - 1)
  const round = () => rounds()[current()]
  const isLast = () => current() === rounds().length - 1
  const doneCount = createMemo(() => rounds().filter(isRoundDone).length)
  const finished = () => doneCount() === rounds().length
  const table = createMemo(() => standings(props.tournament))

  const name = (p: number) => props.tournament.players[p]
  const pairName = (pair: Pair) => pair.map(name).join(' & ')

  const setScore = (matchIndex: number, score: number | null) => {
    setShareStatus('')
    props.onChange({
      ...props.tournament,
      rounds: rounds().map((r, i) =>
        i === current() ? { ...r, matches: r.matches.map((m, j) => (j === matchIndex ? { ...m, score } : m)) } : r,
      ),
    })
  }

  const addRound = () => {
    const { players, courts } = props.tournament
    props.onChange({
      ...props.tournament,
      rounds: [...rounds(), unscored(extraRound(players.length, courts, rounds()))],
    })
    setSelected(rounds().length - 1)
  }

  const removeLastRound = () => {
    props.onChange({ ...props.tournament, rounds: rounds().slice(0, -1) })
    setSelected(rounds().length - 1)
  }

  const share = async () => {
    const lines = table().map((s) => `${s.rank}. ${s.name}: ${s.points} (${s.won}W ${s.drawn}D ${s.lost}L)`)
    const heading = finished() ? 'Americano final result' : `Americano after ${plural(doneCount(), 'round')}`
    try {
      await navigator.clipboard.writeText([heading, ...lines].join('\n'))
      setShareStatus('Copied. Paste it in your group chat.')
    } catch {
      setShareStatus('This browser didn’t allow copying. Take a screenshot instead.')
    }
  }

  return (
    <div class={styles.play}>
      <section class={styles.rounds} aria-label="Rounds">
        <div class={styles.pills}>
          <Index each={rounds()}>
            {(r, i) => (
              <button
                type="button"
                class={styles.pill}
                aria-current={i === current() ? 'true' : undefined}
                aria-label={`Round ${i + 1}${isRoundDone(r()) ? ', finished' : ''}`}
                data-done={isRoundDone(r()) ? '' : undefined}
                onClick={() => setSelected(i)}
              >
                {i + 1}
              </button>
            )}
          </Index>
        </div>

        <h2>
          Round {current() + 1} of {rounds().length}
        </h2>

        <ul class={styles.matches}>
          {/* Index, not For: scoring replaces the match object, and For would rebuild the input being typed in. */}
          <Index each={round().matches}>
            {(match, i) => (
              <li class={styles.match}>
                <p class={styles.court}>Court {i + 1}</p>
                <ScoreRow
                  label={pairName(match().a)}
                  points={props.tournament.points}
                  score={match().score}
                  onScore={(score) => setScore(i, score)}
                />
                <ScoreRow
                  label={pairName(match().b)}
                  points={props.tournament.points}
                  score={match().score === null ? null : props.tournament.points - match().score!}
                  onScore={(score) => setScore(i, score === null ? null : props.tournament.points - score)}
                />
              </li>
            )}
          </Index>
        </ul>

        <Show when={round().rests.length > 0}>
          <p class={styles.rests}>
            <strong>Resting:</strong> {round().rests.map(name).join(', ')}
          </p>
        </Show>

        <div class={styles.actions}>
          <Show
            when={!isLast()}
            fallback={
              <>
                {/* Only when all is played: it takes the place of "Next round", where a double tap would hit it. */}
                <Show when={finished() && rounds().length < MAX_ROUNDS}>
                  <button type="button" class={styles.secondary} onClick={addRound}>
                    Add a round
                  </button>
                </Show>
                <Show when={rounds().length > 1 && round().matches.every((m) => m.score === null)}>
                  <button
                    type="button"
                    class={styles.danger}
                    onClick={(e) => {
                      // The second tap of a double tap on "Next round" lands here too.
                      if (e.detail < 2) removeLastRound()
                    }}
                  >
                    Remove this round
                  </button>
                </Show>
              </>
            }
          >
            <button
              type="button"
              class={isRoundDone(round()) ? styles.primary : styles.secondary}
              onClick={() => setSelected(current() + 1)}
            >
              Next round
            </button>
          </Show>
          <p class={styles.hint}>
            {isRoundDone(round())
              ? 'Round finished.'
              : `Each match is ${props.tournament.points} points. Enter one side and the other fills in.`}
          </p>
        </div>
      </section>

      <section class={styles.board} aria-label="Leaderboard">
        <h2>{finished() ? 'Final leaderboard' : 'Leaderboard'}</h2>
        <table class={styles.table}>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Player</th>
              <th scope="col">
                <abbr title="Won, drawn, lost">W-D-L</abbr>
              </th>
              <th scope="col">
                <abbr title="Points won minus points lost">+/−</abbr>
              </th>
              <th scope="col">
                <abbr title="Points">Pts</abbr>
              </th>
            </tr>
          </thead>
          <tbody>
            <Index each={table()}>
              {(s) => (
                <tr data-leader={s().rank === 1 && s().played > 0 ? '' : undefined}>
                  <td>{s().rank}</td>
                  <th scope="row">{s().name}</th>
                  <td>
                    {s().won}-{s().drawn}-{s().lost}
                  </td>
                  <td>{signed(s().diff)}</td>
                  <td class={styles.points}>{s().points}</td>
                </tr>
              )}
            </Index>
          </tbody>
        </table>
        <Show when={props.tournament.restPoints}>
          <p class={styles.hint}>
            Resting counts as {props.tournament.points / 2} points once the round is finished.
          </p>
        </Show>
        <div class={styles.actions}>
          <button type="button" class={styles.secondary} onClick={share}>
            Copy results
          </button>
          <button type="button" class={styles.danger} onClick={() => props.onStartOver()}>
            Start over
          </button>
        </div>
        <p class={styles.hint} role="status">
          {shareStatus()}
        </p>
      </section>
    </div>
  )
}

function ScoreRow(props: {
  label: string
  points: number
  score: number | null
  onScore: (score: number | null) => void
}) {
  const shown = () => (props.score === null ? '' : String(props.score))
  const [rejected, setRejected] = createSignal(false)

  const onInput = (e: InputEvent & { currentTarget: HTMLInputElement }) => {
    const text = e.currentTarget.value.replace(/\D/g, '')
    const tooHigh = Number(text) > props.points
    setRejected(tooHigh)
    // Typing "25" passes through "2": clear the match rather than leave that behind as a real-looking score.
    props.onScore(text === '' || tooHigh ? null : Number(text))
    e.currentTarget.value = shown()
  }

  return (
    <label class={styles.scoreRow} data-winner={props.score !== null && props.score * 2 > props.points ? '' : undefined}>
      <span>
        {props.label}
        <Show when={rejected()}>
          <span class={styles.error} role="alert">
            Enter a number from 0 to {props.points}.
          </span>
        </Show>
      </span>
      <input
        type="text"
        inputmode="numeric"
        autocomplete="off"
        placeholder="–"
        value={shown()}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={() => setRejected(false)}
        onInput={onInput}
      />
    </label>
  )
}

export default PadelAmericano
