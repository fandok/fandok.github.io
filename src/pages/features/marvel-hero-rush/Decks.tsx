import { For } from 'solid-js'
import { Title } from '@solidjs/meta'
import styles from './MarvelHeroRush.module.css'

type DeckCard = { copies: number; name: string; code: string; level: number }
const draftDeck: { colour: string; cards: DeckCard[] }[] = [
  {
    colour: 'Red, from SD01 Reality',
    cards: [
      { copies: 3, name: '[The Devastator] Hulk', code: 'SD01-015', level: 1 },
      { copies: 3, name: '[MK44-The Brawler] Hulk Buster', code: 'SD01-016', level: 1 },
      { copies: 2, name: '[Fire Support] War Machine', code: 'SD01-003', level: 2 },
      { copies: 3, name: '[Ordnance Drop] Iron Man', code: 'SD01-007', level: 2 },
      { copies: 3, name: '[Ordnance Barrage] War Machine', code: 'SD01-004', level: 3 },
      { copies: 3, name: '[Hero Call] Thor', code: 'SD01-005', level: 3 },
      { copies: 3, name: '[The Red Room Wraith] Black Widow', code: 'SD01-010', level: 3 },
      { copies: 3, name: '[Hero File] Hulk', code: 'SD01-013', level: 3 },
      { copies: 3, name: '[Cosmic Legacy] Silver Surfer', code: 'SD01-018', level: 3 },
      { copies: 2, name: '[Hourglass Bite] Black Widow', code: 'SD01-006', level: 5 },
      { copies: 1, name: '[Self-Destruct Program] Iron Man', code: 'SD01-001', level: 6 },
      { copies: 3, name: '[The Retaliator] Black Panther', code: 'SD01-011', level: 6 },
      { copies: 2, name: '[Hero File] Iron Man', code: 'SD01-012', level: 6 },
    ],
  },
  {
    colour: 'Blue, from SD03 Space',
    cards: [
      { copies: 2, name: '[Wing Gust] Falcon', code: 'SD03-002', level: 3 },
      { copies: 3, name: '[Cold Shadow] New Black Panther', code: 'SD03-004', level: 3 },
      { copies: 3, name: '[Ancestral Plane] New Black Panther', code: 'SD03-011', level: 3 },
      { copies: 3, name: '[Hero File] Falcon', code: 'SD03-013', level: 3 },
      { copies: 2, name: '[Freedom Watcher] New Captain America', code: 'SD03-014', level: 3 },
      { copies: 1, name: '[Supreme Watcher] Captain America', code: 'SD03-001', level: 6 },
      { copies: 2, name: '[Justice Descends] Captain America', code: 'SD03-010', level: 6 },
    ],
  },
]
const count = (cards: DeckCard[]) => cards.reduce((sum, c) => sum + c.copies, 0)
const deckCards = draftDeck.flatMap((d) => d.cards)
const bigCards = count(deckCards.filter((c) => c.level >= 5))

/** Cards still needed for the Surabaya list, on top of SD01 and the loose cards. */
const upgrade = [
  { copies: 3, name: '[Covert Ops] Black Widow', code: 'BP01-002' },
  { copies: 3, name: '[Antimatter] Iron Man', code: 'BP01-001' },
  { copies: 3, name: '[Thunder Speed] Thor', code: 'BP01-011' },
  { copies: 3, name: '[Thunder Caller] Thor', code: 'BP01-021' },
  { copies: 3, name: '[Leverage Up] Hulk Buster', code: 'BP01-030' },
  { copies: 3, name: '[Endgame Battle] Iron Man', code: 'SP01-005' },
  { copies: 3, name: '[Spider-Archenemy] Mysterio', code: 'SP01-002' },
  { copies: 2, name: '[Disintegration Ray] Vision', code: 'BP01-015' },
  { copies: 1, name: '[Self-Destruct Program] Iron Man', code: 'SD01-001', note: 'a second copy' },
  { copies: 1, name: '[Phoenix Host] Jean Grey', code: 'SP01-003' },
  { copies: 3, name: '[I Need You] Captain America', code: 'BP01-077' },
  { copies: 3, name: '[Ancestral Plane] New Black Panther', code: 'SD03-011' },
  { copies: 2, name: '[Supreme Watcher] Captain America', code: 'SD03-001' },
  { copies: 2, name: '[Turn The Tide] Captain America', code: 'BP01-066' },
  { copies: 2, name: '[Time Abduction] Loki', code: 'BP01-063' },
  { copies: 2, name: '[Spider-Ally] Harry Osborn', code: 'SP01-049' },
]
const needed = upgrade.reduce((sum, c) => sum + c.copies, 0)

const products = [
  { code: 'SD01', name: 'Reality', text: 'Red starter deck.' },
  { code: 'SD02', name: 'Mind', text: 'Yellow starter deck.' },
  { code: 'SD03', name: 'Space', text: 'Blue starter deck.' },
  { code: 'SD04', name: 'Time', text: 'Green starter deck.' },
  { code: 'SD05', name: 'Soul', text: 'Orange starter deck.' },
  { code: 'SD06', name: 'Power', text: 'Purple starter deck.' },
  { code: 'BP01', name: 'The Avengers', text: 'Booster box, about Rp600,000 for 20 packs.' },
  { code: 'SP01', name: 'Era of Spiders', text: 'Booster box, about Rp500,000 for 10 packs.' },
  { code: 'BP02', name: 'Doomsday', text: 'Booster box, Rp700,000 for 20 packs at one shop, which had sold out.' },
  { code: 'LP01', name: 'Spider-Sense', text: 'Low-cost reprints. I found no local price.' },
]

function Decks() {
  return (
    <>
      <Title>Decks and what to buy · Marvel Hero Rush</Title>
      <h1 class={styles.title}>Decks</h1>
      <p class={styles.lead}>A first deck from two starters, a winning list to build towards, and what to buy in which order.</p>
      <nav class={styles.jump} aria-label="On this page">
        <a href="#red-blue">First deck</a>
        <a href="#upgrade">Upgrade</a>
        <a href="#products">Products</a>
      </nav>

      <section class={styles.section} id="red-blue">
        <h2>A first Red-Blue deck</h2>
        <p>
          Two starter decks, SD01 Reality and SD03 Space, make this {count(deckCards)}-card deck. It is my own draft and hasn’t been
          tested yet. Check that your SD03 has these copies. Until you own both, plain SD01 is a complete, legal deck.
        </p>
        <For each={draftDeck}>
          {(d) => (
            <table class={styles.deck}>
              <caption>
                {d.colour} ({count(d.cards)})
              </caption>
              <thead>
                <tr>
                  <th scope="col">Card</th>
                  <th scope="col">Level</th>
                  <th scope="col">Copies</th>
                </tr>
              </thead>
              <tbody>
                <For each={d.cards}>
                  {(c) => (
                    <tr>
                      <th scope="row">
                        {c.name} <span class={styles.code}>{c.code}</span>
                      </th>
                      <td>{c.level}</td>
                      <td>{c.copies}</td>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
          )}
        </For>

        <h3>Where the cards go</h3>
        <ul class={styles.list}>
          <li>
            <strong>Front:</strong> [Hero File] Hulk. He has 4500 Power and is free.
          </li>
          <li>
            <strong>Wings:</strong> [Hero File] Falcon or Silver Surfer. Range 2 reaches their Front.
          </li>
          <li>
            <strong>Back:</strong> [Cold Shadow] New Black Panther. He gets +2 Range there, so he reaches their Front.
          </li>
          <li>
            <strong>In hand, for counters:</strong> New Captain America, who is free, and [The Retaliator] Black Panther, who costs 6.
          </li>
          <li>
            <strong>In hand, against Lv6 cards:</strong> [Justice Descends] Captain America. He enters BATTLE for free when the
            opponent’s Lv6 enters the field.
          </li>
          <li>
            <strong>Too slow?</strong> There are {bigCards} cards of Lv5 or Lv6. If they get stuck in your hand, take out one or two.
          </li>
        </ul>
      </section>

      <section class={styles.section} id="upgrade">
        <h2>The deck to build towards</h2>
        <p>
          <a href="https://mhrdecklab.com/decks/red-blue">Vincenzo’s Red-Blue Avengers</a> won in Surabaya on 29 November 2026. That
          was before Doomsday came out, so it is unproven against Doombots.
        </p>
        <h3>Buying order</h3>
        <ol class={styles.list}>
          <li>The SD03 Space starter deck</li>
          <li>Three [Covert Ops] Black Widow (BP01-002)</li>
          <li>[Antimatter] Iron Man (BP01-001)</li>
          <li>[Thunder Speed] Thor (BP01-011)</li>
          <li>The rest as singles</li>
        </ol>
        <p>Skip booster boxes if you only want this deck. I found no cheaper reprint of that Black Widow or Iron Man.</p>
        <table class={styles.deck}>
          <caption>
            Cards I still need ({needed} of 50)
          </caption>
          <thead>
            <tr>
              <th scope="col">Card</th>
              <th scope="col">Copies</th>
            </tr>
          </thead>
          <tbody>
            <For each={upgrade}>
              {(c) => (
                <tr>
                  <th scope="row">
                    {c.name} <span class={styles.code}>{c.note ? `${c.code}, ${c.note}` : c.code}</span>
                  </th>
                  <td>{c.copies}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        <p>
          Prefer Red-Green? Buy SD04 Time instead. It gives you a New Captain America with BLOCK and a Loki that can stop an attack
          from your hand.
        </p>
      </section>

      <section class={styles.section} id="products">
        <h2>Products</h2>
        <p>Prices are from late December 2026 and will change. One local shop listed a starter deck at Rp100,000.</p>
        <dl class={styles.words}>
          <For each={products}>
            {(p) => (
              <div>
                <dt>
                  {p.name} <span class={styles.code}>{p.code}</span>
                </dt>
                <dd>{p.text}</dd>
              </div>
            )}
          </For>
        </dl>
      </section>
    </>
  )
}

export default Decks
