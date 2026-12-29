import { For, Index, Show, createEffect, createMemo, createSignal, onCleanup, onMount, untrack } from 'solid-js'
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
import { GAME_OPTIONS, isTennisScore, isUntouched, newTennisScore, pointLabel, readTennis } from './tennis'
import type { Side, TennisRules, TennisScore } from './tennis'
import styles from './PadelAmericano.module.css'

const POINT_OPTIONS = [12, 16, 20, 21, 24, 32]
const DEFAULT_POINTS = 24
const DEFAULT_GAMES = 4
const MAX_NAME_LENGTH = 24

type ScoredMatch = Match & {
  /** What pair A won; pair B gets the rest of the match's points. Not used with tennis scoring. */
  score: number | null
  /** Set for every match of a tournament with tennis scoring. */
  tennis?: TennisScore
}
type ScoredRound = Omit<Round, 'matches'> & { matches: ScoredMatch[] }

type Tournament = {
  players: string[]
  courts: number
  /** Points per match. Not used with tennis scoring. */
  points: number
  /** Set when matches are played with tennis scoring; each game won then counts as one point. */
  tennis?: TennisRules
  /** Whether resting earns the round's average, so players with fewer games can be compared. */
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

const unscored = (round: Round, tennis: TennisRules | undefined): ScoredRound => ({
  ...round,
  matches: round.matches.map((m) => ({ ...m, score: null, ...(tennis && { tennis: newTennisScore() }) })),
})

/** What each pair won, once the match is over. */
function result(match: ScoredMatch, { points, tennis }: Tournament): [number, number] | undefined {
  if (tennis) {
    const read = readTennis(match.tennis!, tennis)
    return read.done ? read.games : undefined
  }
  return match.score === null ? undefined : [match.score, points - match.score]
}

const isRoundDone = (round: ScoredRound, t: Tournament) => round.matches.every((m) => result(m, t))
const isRoundUntouched = (round: ScoredRound) =>
  round.matches.every((m) => (m.tennis ? isUntouched(m.tennis) : m.score === null))

function standings(tournament: Tournament): Standing[] {
  const { players, restPoints, rounds } = tournament
  const rows = players.map((name) => ({ name, rank: 0, points: 0, played: 0, won: 0, drawn: 0, lost: 0, diff: 0 }))
  for (const round of rounds) {
    let total = 0
    for (const match of round.matches) {
      const won = result(match, tournament)
      if (!won) continue
      total += won[0] + won[1]
      const sides: [Pair, number, number][] = [
        [match.a, won[0], won[1]],
        [match.b, won[1], won[0]],
      ]
      for (const [pair, own, other] of sides) {
        const diff = own - other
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
    // The average is half the points in points mode; tennis matches differ in length, so round it to a half.
    if (restPoints && isRoundDone(round, tournament)) {
      const average = Math.round(total / round.matches.length) / 2
      for (const p of round.rests) rows[p].points += average
    }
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
          (m) =>
            m.a.length === 2 &&
            m.b.length === 2 &&
            (m.score === null || isInt(m.score, 0, t.points)) &&
            (t.tennis ? isTennisScore(m.tennis, t.tennis) : m.tennis === undefined),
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
      (t.tennis === undefined ||
        (GAME_OPTIONS.includes(t.tennis.games) && typeof t.tennis.goldenPoint === 'boolean')) &&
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
      <Title>Padel Americano organizer · Edogawa</Title>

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
  const [isTennis, setIsTennis] = createSignal(false)
  const [points, setPoints] = createSignal(DEFAULT_POINTS)
  const [games, setGames] = createSignal(DEFAULT_GAMES)
  const [goldenPoint, setGoldenPoint] = createSignal(true)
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
    const matches = least === most ? `${least} ${least === 1 ? 'match' : 'matches'}` : `${least}–${most} matches`
    const rest = resting() > 0 ? `, ${resting()} resting each round` : ''
    const full = fullRotation(count(), courts()) === rounds() ? ' Everyone partners everyone once.' : ''
    return `${count()} players, ${matches} each${rest}.${full}`
  }

  const start = (e: SubmitEvent) => {
    e.preventDefault()
    if (!valid()) return
    const tennis = isTennis() ? { games: games(), goldenPoint: goldenPoint() } : undefined
    props.onStart({
      players: players(),
      courts: courts(),
      points: points(),
      tennis,
      restPoints: resting() > 0 && restPoints(),
      rounds: buildRounds(count(), courts(), rounds()).map((round) => unscored(round, tennis)),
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
          Scoring
          <select disabled={!props.ready} onChange={(e) => setIsTennis(e.currentTarget.value === 'tennis')}>
            <option value="points" selected={!isTennis()}>
              Points
            </option>
            <option value="tennis" selected={isTennis()}>
              Tennis
            </option>
          </select>
        </label>
        <Show
          when={isTennis()}
          fallback={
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
          }
        >
          <label class={styles.field}>
            Games to win a match
            <select disabled={!props.ready} onChange={(e) => setGames(Number(e.currentTarget.value))}>
              <For each={GAME_OPTIONS}>
                {(n) => (
                  <option value={n} selected={n === games()}>
                    First to {n}
                  </option>
                )}
              </For>
            </select>
          </label>
        </Show>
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

      <Show when={isTennis()}>
        <label class={styles.check}>
          <input type="checkbox" checked={goldenPoint()} onChange={(e) => setGoldenPoint(e.currentTarget.checked)} />
          Golden point: at 40–40, the next point wins the game
        </label>
      </Show>
      <Show when={count() >= MIN_PLAYERS && resting() > 0}>
        <label class={styles.check}>
          <input type="checkbox" checked={restPoints()} onChange={(e) => setRestPoints(e.currentTarget.checked)} />
          Resting players get {isTennis() ? 'the round’s average games' : `half the points (${points() / 2})`}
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
    const open = props.tournament.rounds.findIndex((r) => !isRoundDone(r, props.tournament))
    return open === -1 ? props.tournament.rounds.length - 1 : open
  })
  const [selected, setSelected] = createSignal(startAt)
  const [shareStatus, setShareStatus] = createSignal('')

  const rounds = () => props.tournament.rounds
  // Another tab may have replaced the tournament with a shorter one.
  const current = () => Math.min(selected(), rounds().length - 1)
  const round = () => rounds()[current()]
  const isLast = () => current() === rounds().length - 1
  const doneCount = createMemo(() => rounds().filter((r) => isRoundDone(r, props.tournament)).length)
  const finished = () => doneCount() === rounds().length
  const table = createMemo(() => standings(props.tournament))

  const roundDone = () => isRoundDone(round(), props.tournament)

  const name = (p: number) => props.tournament.players[p]
  const pairName = (pair: Pair) => pair.map(name).join(' & ')

  const updateMatch = (matchIndex: number, change: Partial<ScoredMatch>) => {
    setShareStatus('')
    props.onChange({
      ...props.tournament,
      rounds: rounds().map((r, i) =>
        i === current() ? { ...r, matches: r.matches.map((m, j) => (j === matchIndex ? { ...m, ...change } : m)) } : r,
      ),
    })
  }

  const addRound = () => {
    const { players, courts, tennis } = props.tournament
    props.onChange({
      ...props.tournament,
      rounds: [...rounds(), unscored(extraRound(players.length, courts, rounds()), tennis)],
    })
    setSelected(rounds().length - 1)
  }

  const removeLastRound = () => {
    props.onChange({ ...props.tournament, rounds: rounds().slice(0, -1) })
    setSelected(rounds().length - 1)
  }

  const share = async () => {
    const unit = props.tournament.tennis ? ' games' : ''
    const lines = table().map((s) => `${s.rank}. ${s.name}: ${s.points}${unit} (${s.won}W ${s.drawn}D ${s.lost}L)`)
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
                aria-label={`Round ${i + 1}${isRoundDone(r(), props.tournament) ? ', finished' : ''}`}
                data-done={isRoundDone(r(), props.tournament) ? '' : undefined}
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
                <Show
                  when={props.tournament.tennis}
                  fallback={
                    <>
                      <ScoreRow
                        label={pairName(match().a)}
                        max={props.tournament.points}
                        score={match().score}
                        isWinner={match().score !== null && match().score! * 2 > props.tournament.points}
                        onScore={(score) => updateMatch(i, { score })}
                      />
                      <ScoreRow
                        label={pairName(match().b)}
                        max={props.tournament.points}
                        score={match().score === null ? null : props.tournament.points - match().score!}
                        isWinner={match().score !== null && match().score! * 2 < props.tournament.points}
                        onScore={(score) =>
                          updateMatch(i, { score: score === null ? null : props.tournament.points - score })
                        }
                      />
                    </>
                  }
                >
                  {(rules) => (
                    <TennisMatch
                      labels={[pairName(match().a), pairName(match().b)]}
                      rules={rules()}
                      score={match().tennis!}
                      onChange={(tennis) => updateMatch(i, { tennis })}
                    />
                  )}
                </Show>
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
                <Show when={rounds().length > 1 && isRoundUntouched(round())}>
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
              class={roundDone() ? styles.primary : styles.secondary}
              onClick={() => setSelected(current() + 1)}
            >
              Next round
            </button>
          </Show>
          <p class={styles.hint}>
            {roundDone()
              ? 'Round finished.'
              : props.tournament.tennis
                ? `First to ${props.tournament.tennis.games} games. Tap a pair’s score when they win a point, open the live score, or type the games.`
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
                <abbr title={props.tournament.tennis ? 'Games won minus games lost' : 'Points won minus points lost'}>
                  +/−
                </abbr>
              </th>
              <th scope="col">
                <Show when={props.tournament.tennis} fallback={<abbr title="Points">Pts</abbr>}>
                  Games
                </Show>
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
            Resting counts as{' '}
            {props.tournament.tennis ? 'the round’s average number of games' : `${props.tournament.points / 2} points`}{' '}
            once the round is finished.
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

function TennisMatch(props: {
  labels: [string, string]
  rules: TennisRules
  score: TennisScore
  onChange: (score: TennisScore) => void
}) {
  const state = createMemo(() => readTennis(props.score, props.rules))
  const sides: Side[] = ['a', 'b']

  const addPoint = (side: Side) => props.onChange({ ...props.score, points: [...props.score.points, side] })
  const undo = () => props.onChange({ ...props.score, points: props.score.points.slice(0, -1) })
  const label = (i: number) => pointLabel(state().current[i], state().current[1 - i])
  const isGoldenPoint = () => props.rules.goldenPoint && state().current.every((n) => n === 3)
  const winner = () => props.labels[state().games[0] > state().games[1] ? 0 : 1]

  const [live, setLive] = createSignal(false)
  let dialog!: HTMLDialogElement
  const openLive = () => {
    setLive(true)
    dialog.showModal()
  }

  // Keep the screen on while the live score is open. The browser drops the lock whenever the page is hidden.
  createEffect(() => {
    if (!live()) return
    let lock: WakeLockSentinel | undefined
    let closed = false
    const request = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (closed) void next.release()
        else lock = next
      } catch {
        // Not supported, or refused to save battery: the score works the same, the screen just dims.
      }
    }
    void request()
    document.addEventListener('visibilitychange', request)
    onCleanup(() => {
      closed = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release()
    })
  })

  const setGames = (i: number, typed: number | null) => {
    const start: [number, number] = [...state().games]
    start[i] = typed ?? 0
    props.onChange({ start, points: [], ended: props.score.ended && start[0] + start[1] > 0 })
  }

  return (
    <>
      <For each={sides}>
        {(side, i) => {
          const own = () => state().games[i()]
          const other = () => state().games[1 - i()]
          return (
            <div class={styles.tennisRow}>
              <ScoreRow
                label={props.labels[i()]}
                // Only one pair can reach the target.
                max={other() === props.rules.games ? props.rules.games - 1 : props.rules.games}
                score={own()}
                isWinner={state().done && own() > other()}
                onScore={(typed) => setGames(i(), typed)}
              />
              <button
                type="button"
                class={styles.point}
                disabled={state().done}
                aria-label={`Point for ${props.labels[i()]}, now ${label(i())}`}
                onClick={() => addPoint(side)}
              >
                {state().done ? '–' : label(i())}
              </button>
            </div>
          )
        }}
      </For>
      <div class={styles.matchActions}>
        <Show when={isGoldenPoint() && !state().done}>
          <span class={styles.golden}>Golden point</span>
        </Show>
        <Show when={!state().done}>
          <button type="button" class={styles.linkButton} onClick={openLive}>
            Live score
          </button>
        </Show>
        <Show when={props.score.points.length > 0 && !props.score.ended}>
          <button type="button" class={styles.linkButton} onClick={undo}>
            Undo point
          </button>
        </Show>
        <Show when={!state().won && state().games[0] + state().games[1] > 0}>
          <button
            type="button"
            class={styles.linkButton}
            onClick={() => props.onChange({ ...props.score, ended: !props.score.ended })}
          >
            {props.score.ended ? 'Continue match' : 'Finish early'}
          </button>
        </Show>
      </div>
      <dialog ref={dialog} class={styles.live} aria-label="Live score" onClose={() => setLive(false)}>
        <Show when={live()}>
          <div class={styles.liveSides}>
            <For each={sides}>
              {(side, i) => (
                <button
                  type="button"
                  class={styles.liveSide}
                  disabled={state().done}
                  aria-label={`Point for ${props.labels[i()]}, now ${label(i())}, ${state().games[i()]} games`}
                  onClick={() => addPoint(side)}
                >
                  <span class={styles.liveName}>{props.labels[i()]}</span>
                  <span class={styles.livePoint}>{state().done ? state().games[i()] : label(i())}</span>
                  <span>{state().done ? 'games won' : `Games: ${state().games[i()]}`}</span>
                </button>
              )}
            </For>
          </div>
          <p class={styles.liveStatus} role="status">
            {state().done
              ? `${winner()} win ${Math.max(...state().games)}–${Math.min(...state().games)}`
              : isGoldenPoint()
                ? 'Golden point: next point wins the game'
                : 'Tap the side that won the point'}
          </p>
          <div class={styles.liveActions}>
            <button
              type="button"
              class={styles.secondary}
              disabled={props.score.points.length === 0}
              onClick={undo}
            >
              Undo point
            </button>
            <button type="button" class={state().done ? styles.primary : styles.secondary} onClick={() => dialog.close()}>
              {state().done ? 'Done' : 'Back to round'}
            </button>
          </div>
        </Show>
      </dialog>
    </>
  )
}

function ScoreRow(props: {
  label: string
  max: number
  isWinner: boolean
  score: number | null
  onScore: (score: number | null) => void
}) {
  const shown = () => (props.score === null ? '' : String(props.score))
  const [rejected, setRejected] = createSignal(false)

  const onInput = (e: InputEvent & { currentTarget: HTMLInputElement }) => {
    const text = e.currentTarget.value.replace(/\D/g, '')
    const tooHigh = Number(text) > props.max
    setRejected(tooHigh)
    // Typing "25" passes through "2": clear the match rather than leave that behind as a real-looking score.
    props.onScore(text === '' || tooHigh ? null : Number(text))
    e.currentTarget.value = shown()
  }

  return (
    <label class={styles.scoreRow} data-winner={props.isWinner ? '' : undefined}>
      <span>
        {props.label}
        <Show when={rejected()}>
          <span class={styles.error} role="alert">
            Enter a number from 0 to {props.max}.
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
