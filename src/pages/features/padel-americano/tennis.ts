/** Tennis scoring for one short match: 0, 15, 30, 40, game, and the first pair to a number of games wins. */

export type Side = 'a' | 'b'
export type TennisRules = {
  /** Games needed to win. There is no two-game lead or tie-break: at 3–3 in a first-to-4, the next game decides. */
  games: number
  /** At 40–40 the next point wins the game, instead of playing advantage. */
  goldenPoint: boolean
}
export type TennisScore = {
  /** Games typed in by hand, for groups that don't count every point here. */
  start: [number, number]
  /** Who won each point since then, in order. Undo drops the last one. */
  points: Side[]
  /** Stopped before anyone reached the target, for example because court time ran out. */
  ended: boolean
}

export const GAME_OPTIONS = [3, 4, 5, 6]
/** Far beyond any real match; only guards against damaged saves. */
const MAX_LOGGED_POINTS = 1000

export const newTennisScore = (): TennisScore => ({ start: [0, 0], points: [], ended: false })

export const isUntouched = ({ start, points }: TennisScore) => start[0] + start[1] + points.length === 0

/** Replays the points into the games won and the score of the game being played. */
export function readTennis({ start, points, ended }: TennisScore, { games: target, goldenPoint }: TennisRules) {
  const games: [number, number] = [...start]
  let current: [number, number] = [0, 0]
  const won = () => games[0] >= target || games[1] >= target
  for (const side of points) {
    if (won()) break
    const i = side === 'a' ? 0 : 1
    current[i]++
    const lead = current[i] - current[1 - i]
    if (current[i] >= 4 && lead >= (goldenPoint ? 1 : 2)) {
      games[i]++
      current = [0, 0]
    }
  }
  return { games, current, done: ended || won(), won: won() }
}

/** What one side of the current game shows: 0, 15, 30, 40 or Ad. */
export function pointLabel(own: number, other: number): string {
  if (own > 3 && own > other) return 'Ad'
  return ['0', '15', '30', '40'][Math.min(own, 3)]
}

export function isTennisScore(value: unknown, { games }: TennisRules): value is TennisScore {
  const v = value as TennisScore
  const validGames = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= games
  return (
    Array.isArray(v?.start) &&
    v.start.length === 2 &&
    v.start.every(validGames) &&
    !v.start.every((n) => n === games) &&
    Array.isArray(v.points) &&
    v.points.length <= MAX_LOGGED_POINTS &&
    v.points.every((p) => p === 'a' || p === 'b') &&
    typeof v.ended === 'boolean'
  )
}
