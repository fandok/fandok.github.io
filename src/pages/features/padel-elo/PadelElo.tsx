import { For, Index, createMemo, createSignal } from 'solid-js'
import { Title } from '@solidjs/meta'
import { A } from '@solidjs/router'
import styles from './PadelElo.module.css'

// ── Rating model ─────────────────────────────────────────────────────────────
// Elo base and rating-tiered K follow Song (2023), arXiv:2310.13719, Eqs. 5–6.
// The new-pair shrink approximates the variance correction in Düring, Fischer & Wolfram
// (2021), arXiv:2109.15046, Eq. 6. The gender offset, per-player expected score and margin
// multiplier are this page's adaptation for padel doubles, not from either paper.

type Gender = 'M' | 'F'
type Team = 'A' | 'B'

type Player = {
  name: string
  team: Team
  rating: number
  gender: Gender
}

const ELO_SCALE = 400
const PROVISIONAL_MATCHES = 10
const MIN_K = 15
const MAX_MARGIN_BONUS = 0.5
const DEFAULT_GENDER_OFFSET = 100
const NEW_PAIR_MATCHES = 3
const NEW_PAIR_SHRINK = 0.2
const START_RATING = 1000
const RATING_PER_LEVEL = 200

/** K = 35 − 5·⌊R/400⌋ (Song 2023, Eq. 6), floored so top players still move. */
function tieredK(rating: number): number {
  return Math.max(MIN_K, 35 - 5 * Math.floor(rating / ELO_SCALE))
}

function expectedScore(own: number, opponent: number): number {
  return 1 / (1 + 10 ** ((opponent - own) / ELO_SCALE))
}

/** 1.0 for a level game split, up to 1.5 for a whitewash. */
function marginMultiplier(winnerGames: number, loserGames: number): number {
  const total = winnerGames + loserGames
  if (total <= 0) return 1
  return 1 + (MAX_MARGIN_BONUS * Math.max(0, winnerGames - loserGames)) / total
}

/** Pull E toward 50% by NEW_PAIR_SHRINK per new pair: the paper's σ² terms add up across both sides. */
function shrinkForNewPairs(expected: number, newPairs: number): number {
  return 0.5 + (expected - 0.5) * (1 - NEW_PAIR_SHRINK * newPairs)
}

type Settings = {
  genderOffset: number
  winner: Team
  winnerGames: number
  loserGames: number
  useMargin: boolean
  newPairs: number
}

type PlayerResult = Player & { expected: number; delta: number }

function rateMatch(players: readonly Player[], settings: Settings): PlayerResult[] {
  const effective = (p: Player) => p.rating + (p.gender === 'M' ? settings.genderOffset : 0)
  const teamAverage = (team: Team) => {
    const members = players.filter((p) => p.team === team)
    return members.reduce((sum, p) => sum + effective(p), 0) / members.length
  }
  const margin = settings.useMargin ? marginMultiplier(settings.winnerGames, settings.loserGames) : 1

  return players.map((p) => {
    const opponent: Team = p.team === 'A' ? 'B' : 'A'
    const expected = shrinkForNewPairs(expectedScore(effective(p), teamAverage(opponent)), settings.newPairs)
    const actual = p.team === settings.winner ? 1 : 0
    return {
      ...p,
      expected,
      delta: tieredK(p.rating) * margin * (actual - expected),
    }
  })
}

const INITIAL_PLAYERS: Player[] = [
  { name: 'A1', team: 'A', rating: 1200, gender: 'M' },
  { name: 'A2', team: 'A', rating: 1200, gender: 'F' },
  { name: 'B1', team: 'B', rating: 1200, gender: 'F' },
  { name: 'B2', team: 'B', rating: 1200, gender: 'F' },
]

const K_EXAMPLES = [800, 1200, 1600, 2000]
const LEVEL_SEEDS = [1, 2, 3, 4, 5, 5.5]

const LOG_FIELDS = [
  'Date and session',
  'All four players and who partnered whom',
  'How many matches each pair has played together',
  'Gender of each player',
  'Final score in games (e.g. 6–3)',
  'Rating before and after, so the formula can be replayed later',
]

const formatSigned = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(1)}`

/** Input handler that ignores an empty or invalid field, so clearing it to retype doesn't snap back. */
const onNumberInput = (apply: (value: number) => void) => (e: { currentTarget: HTMLInputElement }) => {
  const raw = e.currentTarget.value
  const n = Number(raw)
  if (raw.trim() !== '' && Number.isFinite(n)) apply(n)
}

// ── Page ─────────────────────────────────────────────────────────────────────

function PadelElo() {
  const [players, setPlayers] = createSignal<Player[]>(INITIAL_PLAYERS)
  const [genderOffset, setGenderOffset] = createSignal(DEFAULT_GENDER_OFFSET)
  const [winner, setWinner] = createSignal<Team>('A')
  const [winnerGames, setWinnerGames] = createSignal(6)
  const [loserGames, setLoserGames] = createSignal(3)
  const [useMargin, setUseMargin] = createSignal(false)
  const [newPair, setNewPair] = createSignal<Record<Team, boolean>>({ A: false, B: false })

  const settingsWith = (offset: number): Settings => ({
    genderOffset: offset,
    winner: winner(),
    winnerGames: winnerGames(),
    loserGames: loserGames(),
    useMargin: useMargin(),
    newPairs: Number(newPair().A) + Number(newPair().B),
  })
  const withGender = createMemo(() => rateMatch(players(), settingsWith(genderOffset())))
  const withoutGender = createMemo(() => rateMatch(players(), settingsWith(0)))

  const updatePlayer = (index: number, patch: Partial<Player>) =>
    setPlayers((list) => list.map((p, i) => (i === index ? { ...p, ...patch } : p)))

  return (
    <main class={styles.page}>
      <Title>Padel Elo proposal · Edogawa</Title>

      <header class={styles.header}>
        <p class={styles.kicker}>Suggestion for Clubhouse Padel</p>
        <h1 class={styles.title}>An Elo rating for padel doubles</h1>
        <p class={styles.lead}>
          A proposal for the rating trial at{' '}
          <a href="https://clubhouse-padel.pages.dev/" target="_blank" rel="noopener noreferrer">
            Clubhouse
          </a>
          : classic Elo, adapted for pairs, mixed teams and men vs women.
        </p>
      </header>

      <section class={styles.section}>
        <h2>TL;DR</h2>
        <ol class={styles.list}>
          <li>Every player has one rating. New players start from their self-assessed level.</li>
          <li>
            For win odds only, a man counts as <code>rating + G</code> (start with G = {DEFAULT_GENDER_OFFSET}).
          </li>
          <li>A pair's strength is the average of its two players.</li>
          <li>Each player's win chance is their own (adjusted) rating against the opposing pair's average.</li>
          <li>
            Change = <code>K × (result − expected)</code>. K is bigger for new players and smaller for high ratings.
          </li>
        </ol>
      </section>

      <section class={styles.section}>
        <h2>1. The base: Elo</h2>
        <p>The expected score of a player against an opponent, and the update after the match:</p>
        <pre class={styles.formula}>
          {'E = 1 / (1 + 10^((R_opp − R_own) / 400))\nR_new = R_old + K × (S − E)      S = 1 win, 0 loss'}
        </pre>
        <p>
          A 400-point gap means the stronger side is expected to win about 10 of 11 matches. Beating someone you were
          expected to beat earns little; an upset earns a lot. Ratings self-correct, so a wrong start fades after enough
          matches.
        </p>
      </section>

      <section class={styles.section}>
        <h2>2. Doubles: rate the pair, update each player</h2>
        <p>
          Padel is 2 vs 2, and players change partners every session. So the rating lives on the player, and the pair is
          built per match:
        </p>
        <pre class={styles.formula}>
          {'R_pair = (R_1 + R_2) / 2\nE_i    = 1 / (1 + 10^((R_opponent_pair − R_i) / 400))\nΔ_i    = K_i × (S − E_i)'}
        </pre>
        <p>
          Using each player's own rating for <code>E_i</code> (not the pair average) decides how a result is split
          between partners. In a win, the weaker partner gains more, because they were the bigger underdog. In a loss,
          the stronger partner drops more, because they were expected to carry the pair. This stops strong players from
          farming points by always partnering beginners.
        </p>
        <p class={styles.note}>
          Song's paper splits a team's change by each player's in-game performance score (<code>PS / PS_team</code>
          ). Padel sessions don't record a per-player stat, so own rating stands in for it.
        </p>
      </section>

      <section class={styles.section}>
        <h2>3. Gender: an offset in the odds, not in the rating</h2>
        <p>
          In open sessions men and women play each other, and at the same rating the man is usually the favourite. Treat
          that as a known head start when computing odds:
        </p>
        <pre class={styles.formula}>{'R_effective = R + G   if man\nR_effective = R       if woman'}</pre>
        <p>The offset is used only inside the expected score. The stored rating never includes it. The effect:</p>
        <ul class={styles.list}>
          <li>
            <strong>Man beats woman:</strong> he was expected to win, so he gains less (and she loses less).
          </li>
          <li>
            <strong>Woman beats man:</strong> she was the underdog, so she gains more (and he loses more).
          </li>
          <li>
            <strong>Same gender on both sides:</strong> the offsets cancel. It is plain Elo.
          </li>
          <li>
            <strong>Mixed pairs:</strong> a man + woman pair carries half an offset. Men's pair vs mixed pair is a G/2
            head start; men's pair vs women's pair is a full G.
          </li>
        </ul>
        <p>
          <strong>Pick G from data, not by feel.</strong> Start with G = {DEFAULT_GENDER_OFFSET}. After the trial,
          replay all matches with mixed genders using G = 0, 50, 100, 150, 200. Keep the G whose predicted win chances
          match real results best (lowest average of <code>(S − E)²</code>). When G is right, a man and a woman with the
          same rating win about as often against the same opponents.
        </p>
      </section>

      <section class={styles.section}>
        <h2>4. Try it: one match</h2>
        <p class={styles.note}>Edit the four players and the result. Changes are shown with and without G.</p>

        <div class={styles.controls}>
          <label>
            Winner
            <select onChange={(e) => setWinner(e.currentTarget.value as Team)}>
              <option value="A" selected={winner() === 'A'}>
                Pair A
              </option>
              <option value="B" selected={winner() === 'B'}>
                Pair B
              </option>
            </select>
          </label>
          <label>
            Score (games)
            <span class={styles.score}>
              <input
                type="number"
                min="0"
                max="7"
                value={winnerGames()}
                onInput={onNumberInput(setWinnerGames)}
                aria-label="Winner games"
              />
              –
              <input
                type="number"
                min="0"
                max="7"
                value={loserGames()}
                onInput={onNumberInput(setLoserGames)}
                aria-label="Loser games"
              />
            </span>
          </label>
          <label>
            Gender offset G = {genderOffset()}
            <input
              type="range"
              min="0"
              max="300"
              step="25"
              value={genderOffset()}
              onInput={onNumberInput(setGenderOffset)}
            />
          </label>
          <label class={styles.check}>
            <input type="checkbox" checked={useMargin()} onChange={(e) => setUseMargin(e.currentTarget.checked)} />
            Use game margin
          </label>
          <For each={['A', 'B'] as const}>
            {(team) => (
              <label class={styles.check}>
                <input
                  type="checkbox"
                  checked={newPair()[team]}
                  onChange={(e) => setNewPair((current) => ({ ...current, [team]: e.currentTarget.checked }))}
                />
                Pair {team} new together
              </label>
            )}
          </For>
        </div>

        <div class={styles.tableWrap}>
          <table class={styles.table}>
            <thead>
              <tr>
                <th>Player</th>
                <th>Rating</th>
                <th>Gender</th>
                <th>Win chance</th>
                <th>Δ with G</th>
                <th>Δ without G</th>
              </tr>
            </thead>
            <tbody>
              <Index each={withGender()}>
                {(row, i) => (
                  <tr classList={{ [styles.teamB]: row().team === 'B' }}>
                    <td>
                      {row().name}
                      {row().team === winner() ? ' 🏆' : ''}
                    </td>
                    <td>
                      <input
                        type="number"
                        step="50"
                        value={row().rating}
                        onInput={onNumberInput((rating) => updatePlayer(i, { rating }))}
                        aria-label={`${row().name} rating`}
                      />
                    </td>
                    <td>
                      <select
                        onChange={(e) =>
                          updatePlayer(i, {
                            gender: e.currentTarget.value as Gender,
                          })
                        }
                        aria-label={`${row().name} gender`}
                      >
                        <option value="M" selected={row().gender === 'M'}>
                          M
                        </option>
                        <option value="F" selected={row().gender === 'F'}>
                          F
                        </option>
                      </select>
                    </td>
                    <td>{Math.round(row().expected * 100)}%</td>
                    <td
                      classList={{
                        [styles.up]: row().delta > 0,
                        [styles.down]: row().delta < 0,
                      }}
                    >
                      {formatSigned(row().delta)}
                    </td>
                    <td class={styles.muted}>{formatSigned(withoutGender()[i].delta)}</td>
                  </tr>
                )}
              </Index>
            </tbody>
          </table>
        </div>
        <p class={styles.note}>
          Default setup: a mixed pair beats a women's pair, everyone rated 1200. With G the man gains less than his
          partner, and the losers drop less than in plain Elo, because the mixed pair was the favourite. Set the winner
          to Pair B to see the upset reward. Tick “new together” to apply the new-pair shrink from section 7.
        </p>
      </section>

      <section class={styles.section}>
        <h2>5. K-factor and new players</h2>
        <p>Song's paper lowers K as the rating rises. With a floor of {MIN_K}:</p>
        <pre class={styles.formula}>{`K = max(${MIN_K}, 35 − 5 × ⌊R / 400⌋)`}</pre>
        <div class={styles.chips}>
          <For each={K_EXAMPLES}>
            {(r) => (
              <span class={styles.chip}>
                R {r} → K {tieredK(r)}
              </span>
            )}
          </For>
        </div>
        <p>
          For a player's first {PROVISIONAL_MATCHES} matches, double K so they reach the right rating fast. To avoid
          starting everyone at the same number, seed from the <A href="/padel-level">padel level self-check</A>:
        </p>
        <pre class={styles.formula}>{`R_start = ${START_RATING} + ${RATING_PER_LEVEL} × (level − 1)`}</pre>
        <div class={styles.chips}>
          <For each={LEVEL_SEEDS}>
            {(level) => (
              <span class={styles.chip}>
                Level {level.toFixed(1)} → {START_RATING + RATING_PER_LEVEL * (level - 1)}
              </span>
            )}
          </For>
        </div>
        <p>
          Why keep K small once ratings settle: Düring et al. prove ratings converge to true strength only when the step
          size is small and the win-chance curve is gentle. A large K, or very uneven teams, blurs everyone toward the
          middle. The 400 scale and the K floor keep the steps small.
        </p>
      </section>

      <section class={styles.section}>
        <h2>6. Optional: score margin</h2>
        <p>Both papers use only win or loss. Padel has a game score, so a 6–0 can count for more than a 7–6:</p>
        <pre class={styles.formula}>
          {`M = 1 + ${MAX_MARGIN_BONUS} × (games_won − games_lost) / total_games\nΔ = K × M × (S − E)`}
        </pre>
        <p>
          M stays between 1 and 1.5: a close win is near plain Elo, a whitewash is worth up to 50% more. Leave it off
          for the first trial; turn it on once the base model looks right.
        </p>
      </section>

      <section class={styles.section}>
        <h2>7. Optional: new pairs</h2>
        <p>
          Padel partners rotate, so a pair's real strength varies more than the average of two ratings suggests. Düring
          et al. show that this variance pulls the expected result toward 50/50:
        </p>
        <pre class={styles.formula}>{'E ≈ b(Δ) + ½ × b″(Δ) × (σ_A² + σ_B²)'}</pre>
        <p>
          Here b is the win-chance curve, Δ the rating gap, and σ² how much a side's strength varies from match to
          match. For the favourite this term is negative, so the more a pair varies, the less sure the win. A simple
          stand-in for padel: for each pair still in its first {NEW_PAIR_MATCHES} matches together, shrink every
          player's expected score in the match toward 50%. Like the σ² terms, the shrink adds up when both pairs are
          new:
        </p>
        <pre
          class={styles.formula}
        >{`E_shrunk = 0.5 + (E − 0.5) × (1 − ${NEW_PAIR_SHRINK} × new_pairs)      new_pairs = 0, 1 or 2`}</pre>
        <p>
          The favourite then loses less on an upset and gains a little more on a win; the underdog gains less on an
          upset. The {NEW_PAIR_SHRINK} per pair is a starting guess; like G, tune it on the trial log, or leave it off.
        </p>
      </section>

      <section class={styles.section}>
        <h2>8. What to log during the trial</h2>
        <ul class={styles.list}>
          <For each={LOG_FIELDS}>{(field) => <li>{field}</li>}</For>
        </ul>
        <p>
          With this log, any formula or parameter (G, K, margin) can be replayed over the full history and compared, so
          rule changes later need no guessing.
        </p>
      </section>

      <section class={styles.section}>
        <h2>About the papers</h2>
        <p>
          Yuhan Song,{' '}
          <a href="https://arxiv.org/abs/2310.13719" target="_blank" rel="noopener noreferrer">
            “Analysis of ELO Rating Scheme in MOBA Games”
          </a>{' '}
          (arXiv 2310.13719, 2023). Taken from it: the Elo update, the rating-tiered K, and the idea of splitting a team
          result between teammates.
        </p>
        <p class={styles.note}>
          Bertram Düring, Michael Fischer and Marie-Therese Wolfram,{' '}
          <a href="https://arxiv.org/abs/2109.15046" target="_blank" rel="noopener noreferrer">
            “An Elo-type rating model for players and teams of variable strength”
          </a>{' '}
          (arXiv 2109.15046, 2021). Taken from it: the reason to keep K small, and the effect of team variance on the
          expected result.
        </p>
        <p class={styles.note}>
          Caveats: neither paper studies padel, doubles or gender. Song covers 5v5 online games; Düring et al. use
          football squads as the example. Both are simulation-only and report no prediction accuracy on real matches.
          The gender offset, per-player expected score, new-pair shrink and margin multiplier are this page's
          suggestions. Validate them on Clubhouse's own match log.
        </p>
      </section>
    </main>
  )
}

export default PadelElo
