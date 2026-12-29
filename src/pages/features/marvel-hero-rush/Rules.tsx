import { createSignal, For } from 'solid-js'
import { Title } from '@solidjs/meta'
import styles from './MarvelHeroRush.module.css'

const phases = [
  { name: 'Draw', text: 'Take 2 cards.' },
  {
    name: 'Action',
    text: 'In any order: Base Deployment once (1 card face-down, draw 1), call up to 3 characters, move each character once, use effects. Going first: only 1 call on your first turn.',
  },
  {
    name: 'Battle',
    text: 'Rearrange once, then attack: Front, Wings, Back. Both players can respond to each attack. Going first: skip this on your first turn.',
  },
  { name: 'Counter', text: 'The opponent acts first. Take turns until both pass. 1 counter call each.' },
  { name: 'End', text: '“This turn” effects stop. Discard down to 9 cards.' },
]

const endOfTurn = [
  'Did I use Base Deployment?',
  'Is my Front filled, with good Power?',
  'Which of my empty spots can they reach?',
  'Do I have a counter in hand, and can I pay for it?',
  'How many cards are left in my deck?',
]

const words = [
  { word: 'Weakness', text: 'An empty BATTLE spot. Attack it to score 1 Rush Point.' },
  { word: 'Retreat', text: 'The card goes to your RETREAT pile (the discard pile).' },
  { word: 'Prune', text: 'The card goes to the VOID, a separate pile for removed cards.' },
  { word: 'AUTO', text: 'Always on while the card is in the place shown.' },
  { word: 'TRIG', text: 'Happens when its condition is met. If it says “may”, you can choose.' },
  { word: 'ACTI', text: 'You choose to use it, in your own Action Phase.' },
  { word: 'COUNTER·ACTI', text: 'Like ACTI, but also in any Counter Step or Counter Phase, on either player’s turn.' },
  { word: 'COUNTER', text: 'You can call this character from your hand as a counter call.' },
  { word: 'BLOCK', text: 'Once per turn, it takes an attack that could have been aimed at it.' },
  { word: 'DOUBLE ATTACK', text: 'It can attack twice.' },
  { word: 'ASSAULT', text: 'It scores 1 Rush Point when it attacks a character and wins.' },
  { word: 'AIR-ATTACK', text: 'It can attack a filled spot as if it were empty.' },
  { word: 'UNIQUE', text: 'Only 1 card with this name on your field.' },
]

type Zone = 'Front' | 'Wing' | 'Back'
const zones: Zone[] = ['Front', 'Wing', 'Back']
type Spot = { id: string; zone: Zone }
const spots: Spot[] = [
  { id: 'front', zone: 'Front' },
  { id: 'wingLeft', zone: 'Wing' },
  { id: 'wingRight', zone: 'Wing' },
  { id: 'back', zone: 'Back' },
]
/** Steps from a spot to the middle line; the two Fronts are 1 step apart. */
const depth: Record<Zone, number> = { Front: 0, Wing: 1, Back: 2 }
const distance = (from: Zone, to: Zone) => depth[from] + 1 + depth[to]

function RangeHelper() {
  // Compare ids, not objects: Solid's server render treats any two objects in an attribute as equal.
  const [fromId, setFromId] = createSignal(spots[0].id)
  const from = () => spots.find((s) => s.id === fromId())!
  const [range, setRange] = createSignal(1)
  const reaches = (zone: Zone) => distance(from().zone, zone) <= range()
  const result = () => {
    const names = [reaches('Front') && 'their Front', reaches('Wing') && 'both Wings', reaches('Back') && 'their Back'].filter(Boolean)
    if (names.length === 0) return 'can’t reach anyone. Move closer or find more Range.'
    return `can attack ${names.length < 2 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`}.`
  }

  return (
    <div class={styles.range}>
      <div class={styles.board}>
        <p class={styles.side}>Opponent</p>
        <div class={`${styles.field} ${styles.theirs}`}>
          <For each={spots}>
            {(s) => (
              <span class={`${styles.spot} ${styles[s.id]}`} classList={{ [styles.hit]: reaches(s.zone) }}>
                {s.zone}
              </span>
            )}
          </For>
        </div>
        <div class={styles.field}>
          <For each={spots}>
            {(s) => (
              <button
                type="button"
                class={`${styles.spot} ${styles[s.id]}`}
                aria-pressed={fromId() === s.id}
                aria-label={`Your ${s.id === 'wingLeft' ? 'left Wing' : s.id === 'wingRight' ? 'right Wing' : s.zone}`}
                onClick={() => setFromId(s.id)}
              >
                {s.zone}
              </button>
            )}
          </For>
        </div>
        <p class={styles.side}>You</p>
      </div>
      <div class={styles.rangeControls}>
        <p id="range-label">
          <strong>Range</strong>
        </p>
        <div class={styles.chips} role="group" aria-labelledby="range-label">
          <For each={[1, 2, 3, 4, 5]}>
            {(r) => (
              <button type="button" aria-pressed={range() === r} onClick={() => setRange(r)}>
                {r}
              </button>
            )}
          </For>
        </div>
        <p class={styles.result} aria-live="polite">
          From your {from().zone}, Range {range()} {result()}
        </p>
      </div>
    </div>
  )
}

function Rules() {
  return (
    <>
      <Title>Rules and range helper · Marvel Hero Rush</Title>
      <h1 class={styles.title}>Rules</h1>
      <p class={styles.lead}>
        First to 9 Rush Points wins. Attack an empty BATTLE spot to score 1. You also win if the opponent’s deck runs out.
      </p>
      <nav class={styles.jump} aria-label="On this page">
        <a href="#turn">Your turn</a>
        <a href="#cost">Paying</a>
        <a href="#range">Range</a>
        <a href="#fights">Fights and counters</a>
        <a href="#words">Card words</a>
      </nav>

      <section class={styles.section} id="turn">
        <h2>Your turn</h2>
        <ol class={styles.list}>
          <For each={phases}>
            {(p) => (
              <li>
                <strong>{p.name}.</strong> {p.text}
              </li>
            )}
          </For>
        </ol>
        <h3>Before you end your turn</h3>
        <ul class={styles.list}>
          <For each={endOfTurn}>{(q) => <li>{q}</li>}</For>
        </ul>
      </section>

      <section class={styles.section} id="cost">
        <h2>Paying for a character</h2>
        <ul class={styles.list}>
          <li>Lv1 to Lv3: free.</li>
          <li>Lv4 and up: retreat cards from your field that add up to exactly that level.</li>
          <li>A face-down card in BASE counts as Lv1.</li>
          <li>Counter calls cost the same.</li>
        </ul>
      </section>

      <section class={styles.section} id="range">
        <h2>Range helper</h2>
        <p>Tap your character’s spot and its Range to see what it can attack.</p>
        <RangeHelper />
        <table class={styles.deck}>
          <caption>Range you need</caption>
          <thead>
            <tr>
              <th scope="col">From your</th>
              <th scope="col">Front</th>
              <th scope="col">Wings</th>
              <th scope="col">Back</th>
            </tr>
          </thead>
          <tbody>
            <For each={zones}>
              {(from) => (
                <tr>
                  <th scope="row">{from}</th>
                  <For each={zones}>{(to) => <td>{distance(from, to)}</td>}</For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </section>

      <section class={styles.section} id="fights">
        <h2>Fights and counters</h2>
        <ul class={styles.list}>
          <li>Higher Power wins and the loser is retreated. On a tie, both are retreated.</li>
          <li>Beating a character scores nothing by itself.</li>
          <li>After a target is chosen, both players may respond. The defending player goes first.</li>
          <li>Each player gets 1 counter call for the whole Battle Phase, plus 1 in the Counter Phase.</li>
          <li>If the target is no longer valid, for example because the empty spot was filled, the attacker picks a new one within Range.</li>
        </ul>
      </section>

      <section class={styles.section} id="setup">
        <h2>Deck and opening hand</h2>
        <ul class={styles.list}>
          <li>Exactly 50 characters, plus 9 Rush Points.</li>
          <li>At most 2 colours, and at most 3 copies of the same name. The title in brackets is part of the name.</li>
          <li>Draw 6 cards. You may swap any number of them once.</li>
        </ul>
      </section>

      <section class={styles.section} id="words">
        <h2>Words on the cards</h2>
        <dl class={styles.words}>
          <For each={words}>
            {(w) => (
              <div>
                <dt>{w.word}</dt>
                <dd>{w.text}</dd>
              </div>
            )}
          </For>
        </dl>
      </section>
    </>
  )
}

export default Rules
