import { createSignal, For } from 'solid-js'
import { Title } from '@solidjs/meta'
import { A } from '@solidjs/router'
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

type Rarity = 'SR' | 'GR' | 'UR'
/** Each BP01 pack has one card of SR or better. Share of packs per rarity, from about 60 opened packs, and how many cards share it. */
const hitSlot: Record<Rarity, { share: number; cards: number }> = {
  SR: { share: 0.37, cards: 32 },
  GR: { share: 0.35, cards: 24 },
  UR: { share: 0.17, cards: 12 },
}
/** The rarer MR version of a card. Every UR below also has one. */
const mrVersion = { share: 0.1, cards: 40 }

/** Useful BP01 pulls. `price` is the cheapest single in rupiah on 30 December 2026. */
const pulls: { name: string; code: string; rarity: Rarity; price: number; out: string; why: string }[] = [
  { name: '[Covert Ops] Black Widow', code: 'BP01-002', rarity: 'UR', price: 138098, out: '[The Red Room Wraith] Black Widow', why: 'Discard her to give an enemy −2000 Power, on either turn.' },
  { name: '[Antimatter] Iron Man', code: 'BP01-001', rarity: 'UR', price: 81786, out: '[Hero File] Iron Man', why: 'Also Lv6, but he removes a character when called.' },
  { name: '[I Need You] Captain America', code: 'BP01-077', rarity: 'SR', price: 63988, out: '[Hero Call] Thor', why: 'Draws and fills BASE. Thor needs two red BASE cards.' },
  { name: '[Turn The Tide] Captain America', code: 'BP01-066', rarity: 'GR', price: 52729, out: '[The Retaliator] Black Panther', why: 'From hand, saves a Human of Lv4 or below that lost a fight.' },
  { name: '[Quantum Core] Ant-Man', code: 'BP01-064', rarity: 'GR', price: 34590, out: '[Self-Destruct Program] Iron Man', why: '6500 Power in the Battle Phase next to another Blue character.' },
  { name: '[Time Abduction] Loki', code: 'BP01-063', rarity: 'UR', price: 32976, out: '[Hourglass Bite] Black Widow', why: 'From hand, removes a small enemy when your character loses Power.' },
  { name: '[Hostile Focus] Winter Soldier', code: 'BP01-067', rarity: 'GR', price: 24578, out: '[Ordnance Barrage] War Machine', why: '4000 Power, and he can redirect one attack each turn.' },
  { name: '[Thunder Speed] Thor', code: 'BP01-011', rarity: 'SR', price: 51682, out: '[Hero Call] Thor', why: 'Draws a card and can attack characters twice that turn.' },
  { name: '[Disintegration Ray] Vision', code: 'BP01-015', rarity: 'SR', price: 17507, out: '[Hero File] Iron Man', why: 'When called, removes an enemy with 4000 Power or less.' },
]
/** From a Rp600,000 box of 20. I haven't checked the price of a loose pack. */
const PACK_PRICE = 30000
const packCounts = [5, 10, 15, 20]
const rupiah = (n: number) => `Rp${n.toLocaleString('en-US')}`

const perPack = (rarity: Rarity) => {
  const base = hitSlot[rarity].share / hitSlot[rarity].cards
  return rarity === 'UR' ? base + mrVersion.share / mrVersion.cards : base
}
const chance = (rate: number, packs: number) => `${Math.round((1 - (1 - rate) ** packs) * 100)}%`
// A pack has only one of these cards at most, so their rates add up.
const anyPull = pulls.reduce((sum, p) => sum + perPack(p.rarity), 0)

function PackOdds() {
  const [packs, setPacks] = createSignal(10)

  return (
    <>
      <p id="pack-count">How many packs?</p>
      <div class={styles.chips} role="group" aria-labelledby="pack-count">
        <For each={packCounts}>
          {(n) => (
            <button type="button" aria-pressed={packs() === n} onClick={() => setPacks(n)}>
              {n}
            </button>
          )}
        </For>
      </div>
      <p class={styles.result} aria-live="polite">
        {packs()} packs, about {rupiah(packs() * PACK_PRICE)} at the box price. Chance of at least one card below:{' '}
        {chance(anyPull, packs())}.
      </p>
      <table class={styles.deck}>
        <caption>Good pulls, and what to take out</caption>
        <thead>
          <tr>
            <th scope="col">Card</th>
            <th scope="col">Chance</th>
            <th scope="col">Single</th>
          </tr>
        </thead>
        <tbody>
          <For each={pulls}>
            {(p) => (
              <tr>
                <th scope="row">
                  {p.name}{' '}
                  <span class={styles.code}>
                    {p.code} · {p.rarity}
                  </span>
                  <span class={styles.swap}>
                    {p.why} Take out {p.out}.
                  </span>
                </th>
                <td>{chance(perPack(p.rarity), packs())}</td>
                <td>{rupiah(p.price)}</td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </>
  )
}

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
      <p class={styles.lead}>A first deck from two starters, what BP01 packs can add to it, and a winning list to build towards.</p>
      <nav class={styles.jump} aria-label="On this page">
        <a href="#red-blue">First deck</a>
        <a href="#packs">Open packs</a>
        <a href="#weekly">Before the weekly</a>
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

      <section class={styles.section} id="packs">
        <h2>Open packs</h2>
        <p>
          Buy SD03 first, so the deck above is complete. Then open BP01 packs. The <a href="#upgrade">list to build towards</a>{' '}
          needs 24 BP01 cards and only 9 from SP01, so SP01 packs can wait.
        </p>
        <PackOdds />
        <p>
          Chance means at least one copy. Loose packs may cost more than the box price. Swap one card for each copy you pull, so the
          deck stays at 50. If that card has run out, take out another Lv5 or Lv6. The swaps are my own suggestions and haven’t been
          tested.
        </p>
        <p>
          The odds are rough. They use <a href="https://tcgtalk.com/guides/marvel-hero-rush-pull-rates-box-opening">pull rates</a>{' '}
          from only about 60 packs, and assume every card of a rarity is equally likely. If you want one certain card, buy it as a
          single. The <a href="https://mhrdecklab.com/prices/BP01">single prices</a> are the cheapest on 30 December 2026, before
          shipping.
        </p>
      </section>

      <section class={styles.section} id="weekly">
        <h2>Before the weekly</h2>
        <ol class={styles.list}>
          <li>
            Build the deck on <a href="https://rushdee.app/builder">RushDee</a> and practise against the bot. It’s free.
          </li>
          <li>Learn the hand cards first: New Captain America, [The Retaliator] Black Panther and [Justice Descends] Captain America.</li>
          <li>After each loss, write down one mistake and the cards that got stuck in your hand.</li>
          <li>Stop changing the deck the day before. Knowing it well helps more than one new card.</li>
        </ol>
        <p>
          The rest is in <A href="/marvel-hero-rush#prep">My prep</A>.
        </p>
      </section>

      <section class={styles.section} id="upgrade">
        <h2>The deck to build towards</h2>
        <p>
          <a href="https://mhrdecklab.com/decks/red-blue">Vincenzo’s Red-Blue Avengers</a> won in Surabaya on 29 November 2026. That
          was before Doomsday came out, so it is unproven against Doombots.
        </p>
        <p>
          Packs alone won’t finish this list, because it needs three copies of many cards. Keep what you pull, then buy the missing
          cards as singles, starting with [Covert Ops] Black Widow and [Antimatter] Iron Man.
        </p>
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
