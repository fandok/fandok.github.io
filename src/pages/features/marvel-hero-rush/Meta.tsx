import { For } from 'solid-js'
import { Title } from '@solidjs/meta'
import styles from './MarvelHeroRush.module.css'

const threats = [
  { name: '[Covert Ops] Black Widow', code: 'BP01-002', colour: 'Red', text: 'Discarded from hand: one of your characters gets −2000 Power this turn, even in the middle of a fight.' },
  { name: '[Antimatter] Iron Man', code: 'BP01-001', colour: 'Red', text: 'Removes a character when called. The more cards they pay with, the higher the level he can remove.' },
  { name: '[I Need You] Captain America', code: 'BP01-077', colour: 'Blue', text: 'Draws a card and adds one to BASE, so their Lv5 and Lv6 cards come sooner.' },
  { name: '[Turn The Tide] Captain America', code: 'BP01-066', colour: 'Blue', text: 'From hand, brings back a Human of Lv4 or below that just lost a fight.' },
  { name: '[Quantum Core] Ant-Man', code: 'BP01-064', colour: 'Blue', text: '4000 Power, but 6500 in the Battle Phase if they have another Blue character in BATTLE.' },
  { name: '[Pym Arrow] Hawkeye', code: 'BP01-099', colour: 'Green', text: 'When your Lv4 or higher arrives, they can discard 2 cards to remove Hawkeye and one of your characters.' },
]

const meta = [
  { colours: 'Red + Blue', decks: 43, wins: 6 },
  { colours: 'Red + Green', decks: 19, wins: 4 },
  { colours: 'Yellow + Green', decks: 9, wins: 5 },
  { colours: 'Green + Purple', decks: 8, wins: 1 },
  { colours: 'Orange + Purple', decks: 7, wins: 0 },
]
const mostDecks = Math.max(...meta.map((m) => m.decks))

const antimatterAnswers = [
  {
    name: '[Justice Descends] Captain America',
    code: 'SD03-010',
    text: 'Enters for free when their Lv6 arrives. He has 5000 Power but can’t attack. Later he can pay for a whole Lv6 by himself.',
  },
  {
    name: '[Supreme Watcher] Captain America',
    code: 'SD03-001',
    text: 'A counter call that adds Iron Man’s Power to his own: 500 + 6500 = 7000. He costs 6 levels, so pay from BASE.',
  },
  {
    name: '[Hero File] Iron Man with Hulk Buster',
    code: 'SD01-012 + SD01-016',
    text: '6000 + 1000 = 7000 Power, enough to win the fight.',
  },
  {
    name: 'A cheap character at Front',
    code: 'any Lv1 to Lv3',
    text: 'With Range 1 he can only hit your Front. If it is filled, he scores nothing.',
  },
]

const decks = [
  { name: 'Doombots', colours: 'Green + Purple', text: 'The deck to beat since Doomsday. They won in Depok and lost in both Surabaya semifinals on 20 December.' },
  { name: 'Spiders', colours: 'Yellow + Green', text: 'Won in Macao in October, Bandung in November and Surabaya in December.' },
  { name: 'Knull', colours: 'Red + Blue', text: 'Still reaches finals, but is less dominant than in October.' },
  { name: 'Guardians', colours: 'Orange + Purple', text: 'Often in the top cut, with no first place in this data.' },
]

function Meta() {
  return (
    <>
      <Title>Meta and matchups · Marvel Hero Rush</Title>
      <h1 class={styles.title}>Meta and matchups</h1>
      <p class={styles.lead}>The cards you are likely to face, how SD01 and SD03 can answer them, and which decks are winning.</p>
      <nav class={styles.jump} aria-label="On this page">
        <a href="#expect">Cards to expect</a>
        <a href="#antimatter">Antimatter Iron Man</a>
        <a href="#covert-ops">Covert Ops Black Widow</a>
        <a href="#results">Results</a>
      </nav>

      <section class={styles.section} id="expect">
        <h2>Cards to expect</h2>
        <dl class={styles.words}>
          <For each={threats}>
            {(t) => (
              <div>
                <dt>
                  {t.name}{' '}
                  <span class={styles.code}>
                    {t.colour} · {t.code}
                  </span>
                </dt>
                <dd>{t.text}</dd>
              </div>
            )}
          </For>
        </dl>
      </section>

      <section class={styles.section} id="antimatter">
        <h2>Against Antimatter Iron Man</h2>
        <p>
          He is Lv6 with 6500 Power and Range 1. When called, he removes one of your characters with a level up to the number of cards
          they paid with. Two Lv3 characters remove only a Lv2 or lower. Six face-down cards can remove anything.
        </p>
        <dl class={styles.words}>
          <For each={antimatterAnswers}>
            {(a) => (
              <div>
                <dt>
                  {a.name} <span class={styles.code}>{a.code}</span>
                </dt>
                <dd>{a.text}</dd>
              </div>
            )}
          </For>
        </dl>
        <p>[Hourglass Bite] Black Widow (SD01-006) can’t remove him, because she stops at Lv5.</p>
      </section>

      <section class={styles.section} id="covert-ops">
        <h2>Against Covert Ops Black Widow</h2>
        <p>
          She is discarded from hand to give one of your characters −2000 Power, on either player’s turn. You can’t stop her, so play
          around her:
        </p>
        <ul class={styles.list}>
          <li>Attack empty spots. Power doesn’t matter there.</li>
          <li>Win fights by more than 2000, or accept that you might lose them.</li>
          <li>Attack with a less important character first to tempt her out.</li>
          <li>Don’t put everything into one big fighter.</li>
        </ul>
      </section>

      <section class={styles.section} id="results">
        <h2>What people play</h2>
        <p>
          The five most common colour pairs among 104 top-cut decks, from 17 tournaments between 30 August and 24 December 2026. It
          shows which decks got far, not how often they win.
        </p>
        <table class={styles.meta}>
          <thead>
            <tr>
              <th scope="col">Colours</th>
              <th scope="col">Decks</th>
              <th scope="col">First places</th>
            </tr>
          </thead>
          <tbody>
            <For each={meta}>
              {(m) => (
                <tr>
                  <th scope="row">
                    {m.colours}
                    <span class={styles.metaBar} style={{ width: `${(m.decks / mostDecks) * 100}%` }} aria-hidden="true" />
                  </th>
                  <td>{m.decks}</td>
                  <td>{m.wins}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        <dl class={styles.words}>
          <For each={decks}>
            {(d) => (
              <div>
                <dt>
                  {d.name} <span class={styles.code}>{d.colours}</span>
                </dt>
                <dd>{d.text}</dd>
              </div>
            )}
          </For>
        </dl>
        <p>
          Yogie won the Indonesian Regionals in November with Red + Green. I found no overseas results from after Doomsday.
        </p>
        <p>
          <strong>Can SD01 and SD03 keep up?</strong> They can compete at a weekly, but expect to be the underdog against tuned decks.
          This is untested, and I don’t know yet how they do against Doombots.
        </p>
        <p>
          For newer results, see <a href="https://mhrdecklab.com/decks/meta">the meta page on MHR Deck Lab</a> and their{' '}
          <a href="https://mhrdecklab.com/news/multiverse-battle-december-2026-surabaya-depok-results">December results</a>.
        </p>
      </section>
    </>
  )
}

export default Meta
