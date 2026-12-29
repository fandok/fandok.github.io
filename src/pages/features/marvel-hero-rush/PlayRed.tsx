import { For } from 'solid-js'
import { Title } from '@solidjs/meta'
import styles from './MarvelHeroRush.module.css'

const plan = [
  { stage: 'Early', text: '[Hero File] Hulk (SD01-013) at Front, Silver Surfer (SD01-018) or [Ordnance Barrage] War Machine (SD01-004) on the Wings, and one face-down card every turn.' },
  { stage: 'Middle', text: 'Use the Hulk discount to land a Lv6, then refill the spots you emptied.' },
  { stage: 'Late', text: 'Hold [The Retaliator] Black Panther (SD01-011) with 6 levels in BASE. Save [Thunder Wrath] Thor (SD01-017) for your last 1 or 2 points.' },
]

const tricks = [
  {
    title: '1. The Hulk discount',
    text: [
      '[Rage Exhaustion] Hulk (SD01-008) is free when nobody has a Lv4 or higher on the field. Once he is down, he counts as Lv5.',
      'Retreat him plus 1 face-down card to pay for a Lv6, such as [Hero File] Iron Man (SD01-012) with 6000 Power and Range 2. This can all happen in one turn.',
    ],
  },
  {
    title: '2. The cheap knockout',
    text: [
      'Discard [Hourglass Bite] Black Widow (SD01-006) instead of calling her. You retreat a weak character in BATTLE and 1 BASE card, and remove an enemy Lv5 or lower from BATTLE. Then attack the gap.',
    ],
  },
  {
    title: '3. The surprise boost',
    text: [
      'Call Hulk Buster (SD01-016) into BASE. When a fight is close, even on the opponent’s turn, attach him to your fighter for +1000 Power.',
    ],
  },
]

const combos = [
  { name: 'Draw engine', text: 'Call [Hero Call] Thor (SD01-005), retreat 2 red BASE cards and draw 2. Then call [The Devastator] Hulk (SD01-015), remove a red character from RETREAT and draw 1. It burns fuel, so use it when your hand is low.' },
  { name: 'War Machine and Black Widow', text: 'Attach [The Red Room Wraith] Black Widow (SD01-010) from hand to [Fire Support] War Machine (SD01-003) in BATTLE. He gets +1 Range and one enemy in BATTLE loses 1000 Power. It doesn’t use up a call.' },
  { name: 'Silver Surfer', text: 'When he (SD01-018) is retreated to pay for a call, you can put the top card of your deck face-down in BASE. He then goes to the bottom of your deck.' },
  { name: 'Beating bigger enemies', text: 'Call [Ordnance Drop] Iron Man (SD01-007) and discard a card to give a Lv5 or lower enemy −2000 Power. Then attack it with [Hero File] Hulk (SD01-013).' },
]

const mistakes = [
  'Calling a big card before the Lv5 Hulk (SD01-008). Your own Lv4 or higher turns off his discount.',
  'Paying with your Front character and leaving the spot open.',
  'Using every trick at once. Keep one card back for defence.',
  'Building around [Self-Destruct Program] Iron Man (SD01-001). The starter has one copy, and he needs cards attached while the enemy has a Lv5 or higher.',
]

function PlayRed() {
  return (
    <>
      <Title>How to play Red (SD01) · Marvel Hero Rush</Title>
      <h1 class={styles.title}>How to play Red</h1>
      <p class={styles.lead}>
        For the SD01 Reality starter deck: fill your spots with free characters, turn cards into BASE fuel, then drop a big one.
      </p>

      <section class={styles.section}>
        <h2>Game plan</h2>
        <dl class={styles.words}>
          <For each={plan}>
            {(p) => (
              <div>
                <dt>{p.stage}</dt>
                <dd>{p.text}</dd>
              </div>
            )}
          </For>
        </dl>
      </section>

      <section class={styles.section}>
        <h2>Learn these 3 tricks first</h2>
        <For each={tricks}>
          {(t) => (
            <>
              <h3>{t.title}</h3>
              <For each={t.text}>{(p) => <p>{p}</p>}</For>
            </>
          )}
        </For>
      </section>

      <section class={styles.section}>
        <h2>Then add these</h2>
        <dl class={styles.words}>
          <For each={combos}>
            {(c) => (
              <div>
                <dt>{c.name}</dt>
                <dd>{c.text}</dd>
              </div>
            )}
          </For>
        </dl>
      </section>

      <section class={styles.section}>
        <h2>Mistakes to avoid</h2>
        <ul class={styles.list}>
          <For each={mistakes}>{(m) => <li>{m}</li>}</For>
        </ul>
      </section>
    </>
  )
}

export default PlayRed
