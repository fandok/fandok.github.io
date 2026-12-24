/** Americano scheduling. Players are referred to by index. */

export type Pair = [number, number]
export type Match = { a: Pair; b: Pair }
export type Round = { matches: Match[]; rests: number[] }

export const MIN_PLAYERS = 4
export const MAX_PLAYERS = 24
export const MAX_ROUNDS = 40

const RESTARTS = 20
const SWAPS_PER_ROUND = 200
const LINE_UPS_PER_ROUND = 6
/** Meeting the same partner again is much worse than meeting the same opponent again. */
const PARTNER_WEIGHT = 10
const BACK_TO_BACK_REST_COST = 2

export const maxCourts = (players: number) => Math.max(1, Math.floor(players / 4))

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

/** With everyone (or everyone but one) on court, a full rotation partners everyone exactly once. */
export function fullRotation(players: number, courts: number): number | undefined {
  const onCourt = courts * 4
  if (onCourt === players) return players - 1
  return onCourt === players - 1 ? players : undefined
}

/** A round count where everyone plays equally often, close to partnering everyone once. */
export function suggestedRounds(players: number, courts: number): number {
  const full = fullRotation(players, courts)
  if (full) return full
  const equalPlay = players / gcd(players, courts * 4)
  const everyPartnership = (players * (players - 1)) / 2 / (courts * 2)
  const cycles = Math.min(Math.round(everyPartnership / equalPlay), Math.floor(24 / equalPlay))
  return Math.max(1, cycles) * equalPlay
}

function shuffled<T>(items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** How often each two players have partnered or faced each other, and who has rested. */
class History {
  readonly partners: number[][]
  readonly opponents: number[][]
  readonly rests: number[]
  readonly lastRest: number[]
  private round = 0
  private backToBackRests = 0

  constructor(players: number, rounds: Round[] = []) {
    const grid = () => Array.from({ length: players }, () => new Array<number>(players).fill(0))
    this.partners = grid()
    this.opponents = grid()
    this.rests = new Array<number>(players).fill(0)
    this.lastRest = new Array<number>(players).fill(-1)
    rounds.forEach((r) => this.add(r))
  }

  add({ matches, rests }: Round) {
    const bump = (grid: number[][], p: number, q: number) => {
      grid[p][q]++
      grid[q][p]++
    }
    for (const { a, b } of matches) {
      bump(this.partners, ...a)
      bump(this.partners, ...b)
      for (const p of a) for (const q of b) bump(this.opponents, p, q)
    }
    for (const p of rests) {
      if (this.restedLast(p)) this.backToBackRests++
      this.rests[p]++
      this.lastRest[p] = this.round
    }
    this.round++
  }

  private restedLast(p: number) {
    return this.round > 0 && this.lastRest[p] === this.round - 1
  }

  roundCost({ matches, rests }: Round) {
    const repeats = matches.reduce((sum, { a, b }) => sum + this.matchCost(...a, ...b), 0)
    return repeats + BACK_TO_BACK_REST_COST * rests.filter((p) => this.restedLast(p)).length
  }

  matchCost(p: number, q: number, r: number, s: number) {
    const { partners, opponents } = this
    return (
      PARTNER_WEIGHT * (partners[p][q] ** 2 + partners[r][s] ** 2) +
      opponents[p][r] ** 2 +
      opponents[p][s] ** 2 +
      opponents[q][r] ** 2 +
      opponents[q][s] ** 2
    )
  }

  /** Lower is a more even schedule. */
  total() {
    let sum = BACK_TO_BACK_REST_COST * this.backToBackRests
    for (let p = 0; p < this.rests.length; p++) {
      for (let q = 0; q < p; q++) sum += PARTNER_WEIGHT * this.partners[p][q] ** 2 + this.opponents[p][q] ** 2
    }
    return sum
  }
}

/**
 * Improves a line-up (four seats per match: a pair, then the pair they face) by random swaps.
 * `unit` 1 swaps single players; 2 swaps whole pairs, which keeps the partnerships.
 */
function improve(seats: number[], history: History, unit: 1 | 2): number[] {
  const costAt = (match: number) =>
    history.matchCost(seats[match * 4], seats[match * 4 + 1], seats[match * 4 + 2], seats[match * 4 + 3])
  const swap = (i: number, j: number) => {
    for (let k = 0; k < unit; k++) [seats[i + k], seats[j + k]] = [seats[j + k], seats[i + k]]
  }
  for (let n = 0; n < SWAPS_PER_ROUND; n++) {
    const i = Math.floor((Math.random() * seats.length) / unit) * unit
    const j = Math.floor((Math.random() * seats.length) / unit) * unit
    const [mi, mj] = [Math.floor(i / 4), Math.floor(j / 4)]
    if (i === j || (unit === 2 && mi === mj)) continue
    const cost = () => costAt(mi) + (mi === mj ? 0 : costAt(mj))
    const before = cost()
    swap(i, j)
    if (cost() > before) swap(i, j)
  }
  return seats
}

const toMatches = (seats: number[]): Match[] =>
  Array.from({ length: seats.length / 4 }, (_, m) => ({
    a: [seats[m * 4], seats[m * 4 + 1]],
    b: [seats[m * 4 + 2], seats[m * 4 + 3]],
  }))

/**
 * Whoever has rested least rests next. Among equals, always resting whoever rested longest ago would split
 * players into fixed groups that never meet (8 players on 1 court), so other choices are tried too.
 */
function mixedRound(players: number, courts: number, history: History): Round {
  const resting = players - courts * 4
  let best: { round: Round; cost: number } | undefined
  for (let n = 0; n < (resting > 0 ? LINE_UPS_PER_ROUND : 1); n++) {
    const order = shuffled(Array.from({ length: players }, (_, i) => i)).sort(
      (p, q) => history.rests[p] - history.rests[q] || (n === 0 ? history.lastRest[p] - history.lastRest[q] : 0),
    )
    const round: Round = {
      rests: order.slice(0, resting),
      matches: toMatches(improve(shuffled(order.slice(resting)), history, 1)),
    }
    const cost = history.roundCost(round)
    if (!best || cost < best.cost) best = { round, cost }
  }
  return best!.round
}

/** Circle method: one player stays put while the rest rotate, so no partnership repeats. */
function rotationRound(order: number[], round: number, history: History): Round {
  const size = order.length % 2 === 0 ? order.length : order.length + 1
  const turning = size - 1
  const seat = (i: number): number | undefined => (i === turning ? order[turning] : order[(i + round) % turning])
  const pairs: Pair[] = []
  const rests: number[] = []
  for (let i = 0; i < size / 2; i++) {
    // The fixed seat is empty for an odd number of players: whoever would sit there rests.
    const p = i === 0 ? seat(turning) : seat(turning - i)
    const q = seat(i)
    if (p === undefined) rests.push(q!)
    else pairs.push([p, q!])
  }
  return { rests, matches: toMatches(improve(shuffled(pairs).flat(), history, 2)) }
}

export function buildRounds(players: number, courts: number, count: number): Round[] {
  const rotation = fullRotation(players, courts) ?? 0
  let best: { rounds: Round[]; cost: number } | undefined
  for (let attempt = 0; attempt < RESTARTS; attempt++) {
    const history = new History(players)
    const order = shuffled(Array.from({ length: players }, (_, i) => i))
    const rounds: Round[] = []
    for (let r = 0; r < count; r++) {
      const round = r < rotation ? rotationRound(order, r, history) : mixedRound(players, courts, history)
      history.add(round)
      rounds.push(round)
    }
    const cost = history.total()
    if (!best || cost < best.cost) best = { rounds, cost }
  }
  return best!.rounds
}

/** One more round that fits what has been played so far. */
export const extraRound = (players: number, courts: number, played: Round[]): Round =>
  mixedRound(players, courts, new History(players, played))
