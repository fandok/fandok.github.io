import { createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { Title } from '@solidjs/meta'
import styles from './MarvelHeroRush.module.css'

/** One day's reading. Reviews are the same shape, without the longer text. */
type Lesson = { title: string; text: string[]; tip: string; question: string; answer: string }
type Stage = { name: string; goal: string; lessons: Lesson[] }

// Rules checked against the English Comprehensive Rules 1.03, card effects against the printed text.
const stages: Stage[] = [
  {
    name: 'The basics',
    goal: 'Play a full game without stopping to look things up.',
    lessons: [
      {
        title: 'How you win',
        text: [
          'Be the first to get 9 Rush Points. You score 1 each time you attack an empty spot in the opponent’s BATTLE area. The rules call an empty spot a Weakness; some guides call it an Opening.',
          'Beating a character scores nothing by itself. It is useful because it leaves an empty spot behind.',
          'You also win if the opponent’s deck runs out of cards.',
        ],
        tip: 'Before each attack, look for an empty spot first and a fight second.',
        question: 'Their Front has a strong Hulk and one Wing is empty. Your attacker can reach both. Which do you attack?',
        answer: 'The empty Wing. It scores a point, and your attacker doesn’t have to fight anyone.',
      },
      {
        title: 'Your turn, step by step',
        text: [
          'Draw 2 cards. Then comes the Action Phase, where you can do things in any order: put a card face-down in BASE, call up to 3 characters, move characters and use effects.',
          'Next is the Battle Phase, where your characters attack. After it, both players get a short Counter Phase. At the end, discard down to 9 cards.',
          'If you go first, your first turn is smaller: only 1 call, and no Battle Phase.',
        ],
        tip: 'Say each phase out loud for your first few games. It stops you from skipping Base Deployment.',
        question: 'You go second. On your first turn, how many characters can you call, and can you attack?',
        answer: 'Up to 3, and yes. The limits apply only to the first player’s first turn.',
      },
      {
        title: 'Paying for big characters',
        text: [
          'Lv1 to Lv3 characters are free. For Lv4 and up, you retreat characters from your own field.',
          'Their levels must add up to exactly the level you are calling. Paying too much is not allowed.',
          'Each face-down card in BASE counts as Lv1, whatever is printed on it. That makes them good small change.',
        ],
        tip: 'Pay with the weakest cards that make the exact number. Keep the ones that can still attack.',
        question: 'You want to call a Lv6. On your field you have a Lv3, a Lv2 and two face-down cards. What do you pay with?',
        answer: 'The Lv3, the Lv2 and one face-down card: 3 + 2 + 1 = 6. Adding the second face-down card would make 7, which is not allowed.',
      },
      {
        title: 'BASE is your savings account',
        text: [
          'Once per turn, Base Deployment lets you put a card from your hand face-down in BASE and draw a new one. It saves a level for later and replaces a card you didn’t need.',
          'BASE holds 6 cards in total. Characters there can’t attack.',
          'Each character can move once per turn between BATTLE and BASE, but not on the turn it came onto the field.',
        ],
        tip: 'Put down the card you are least likely to use soon. Early in the game, that is often a Lv6.',
        question: 'You called a character into BASE this turn. Can you move it to BATTLE and attack with it now?',
        answer: 'No. It came onto the field this turn, so it has to wait until your next turn. If you want it to attack now, call it straight into BATTLE.',
      },
      {
        title: 'Choosing your opening hand',
        text: [
          'You start with 6 cards and can swap any number of them, once.',
          'Look for Lv1 to Lv3 characters you can call for free in the first two turns. One big card is fine. Three will get stuck in your hand.',
        ],
        tip: 'Ask one question: what will I call on turn one and turn two? If you have no answer, swap more cards.',
        question: 'You draw a Lv3 Hulk, a Lv3 Silver Surfer, a Lv1 Hulk, two Lv6 Iron Men and a Lv6 Black Panther with COUNTER. What do you swap?',
        answer: 'Swap both Iron Men, because you can’t pay for them early. Keep the three low cards. Black Panther could go either way: he is a useful surprise later, but slow.',
      },
    ],
  },
  {
    name: 'Range and attacking',
    goal: 'See which attacks are possible before you start the Battle Phase.',
    lessons: [
      {
        title: 'Range counts steps',
        text: [
          'Picture one line: your Back, your Wings, your Front, their Front, their Wings, their Back. Each jump is 1 step, and Range is how many steps a character can reach.',
          'So the same character reaches less from further back. Range 1 at Front hits their Front, but Range 1 on a Wing hits nothing.',
          'Characters in between don’t block the way. Only the distance matters.',
        ],
        tip: 'Put Range 1 characters at Front and save your longer Range for the Wings and Back.',
        question: 'Falcon has Range 2 and stands on your Wing. Which spots can he attack?',
        answer: 'Only their Front. It is 1 step to your own Front and 1 more to theirs. From your Front he could reach their Wings too.',
      },
      {
        title: 'Attack in the right order',
        text: [
          'At the start of the Battle Phase you may rearrange your BATTLE characters once. This isn’t a move, so even characters you just called can change spots.',
          'Then you attack in a fixed order: Front, Wings, Back. If both Wings are filled, you choose which goes first.',
          'Plan backwards. Early attackers clear a spot, and later attackers score through it.',
        ],
        tip: 'Decide all your attacks before you make the first one. Once you skip your Front, it can’t attack later that turn.',
        question: 'All their spots are full, with 3500 Power at Front. You have Hulk (4500 Power, Range 1) at Front and a character with Range 3 at Back. How can you score?',
        answer: 'Hulk attacks first and beats their Front, which leaves it empty. Then your Back attacks that empty Front, 3 steps away, for 1 Rush Point.',
      },
      {
        title: 'Winning a fight',
        text: [
          'Compare Power. The higher number wins and the loser is retreated. If it’s a tie, both are retreated.',
          'After the target is chosen, both players can respond, so the Power you see isn’t always the final Power.',
        ],
        tip: 'A tie can be a good trade if you still have an attacker left to use the empty spot.',
        question: 'Your Front has 3500 Power, and so does theirs. You also have a Range 2 character on a Wing. Is attacking Front against Front worth it?',
        answer: 'Often, yes. Both are retreated, their Front is now empty, and your Wing can score there. The price is that your Front is open on their turn.',
      },
    ],
  },
  {
    name: 'Counters and defence',
    goal: 'Stay calm when the opponent acts on your turn, and do the same to them.',
    lessons: [
      {
        title: 'When you can counter',
        text: [
          'After each attack target is chosen, there is a Counter Step. The defending player acts first, then you take turns until both of you pass in a row. The Counter Phase after all the attacks works the same way.',
          'With each action you can call a character that has COUNTER, use a COUNTER·ACTI effect, or pass.',
          'Each player gets only 1 counter call for the whole Battle Phase, plus 1 in the Counter Phase. COUNTER·ACTI effects don’t have that limit.',
        ],
        tip: 'Notice when the opponent uses their counter call. After that, your remaining attacks are safer.',
        question: 'The opponent makes a counter call during your first attack. Can they make another during your second attack?',
        answer: 'No, not in this Battle Phase. They can still use COUNTER·ACTI effects, and they get 1 more counter call in the Counter Phase.',
      },
      {
        title: 'Filling a gap with a counter call',
        text: [
          'If an attack is aimed at an empty spot and you fill it, the attacker has to choose a target again.',
          'Counter calls cost the same as normal calls. [Freedom Watcher] New Captain America (SD03-014) is Lv3, so he is free. [The Retaliator] Black Panther (SD01-011) is Lv6, so you need 6 levels to pay for him.',
        ],
        tip: 'Pay for big counter calls with cards in BASE. If you pay with BATTLE characters, you open new empty spots.',
        question: 'A 4000 Power character attacks your empty Front. You counter call New Captain America (1500 Power) into it. Are you safe?',
        answer: 'Not completely. The attacker chooses again, and may beat him or hit another empty spot within Range. But if they fight him, this attack scores no point.',
      },
      {
        title: 'Choosing what to leave open',
        text: [
          'You won’t always fill all 4 spots, so leave open the one that is hardest to reach. That is your Back: an attacker needs Range 3 from Front, 4 from a Wing and 5 from Back.',
          'Your Front is the easiest to reach, so fill it first, with high Power if you can.',
          'An empty spot stays empty after it is hit, so several attackers can score on the same one.',
        ],
        tip: 'Before you end your turn, count how many of their characters can reach each of your empty spots.',
        question: 'You have three characters in BATTLE. Which spot do you leave empty?',
        answer: 'Usually Back. Few characters have the Range to reach it. Check the Range of their cards first, because some effects add to it.',
      },
    ],
  },
  {
    name: 'Decks and game day',
    goal: 'Bring a deck that works and know what you will play against.',
    lessons: [
      {
        title: 'Building a smooth deck',
        text: [
          'A deck has exactly 50 characters, at most 2 colours, and at most 3 cards with the same name. You also need 9 Rush Points.',
          'Most of your deck should be Lv1 to Lv3. They are free, they fill your spots, and they pay for the big ones.',
          'Lv5 and Lv6 cards win fights but get stuck in your hand. Start with a handful and adjust after a few games.',
        ],
        tip: 'After each game, write down which cards were stuck in your hand. If the same card shows up three times, cut one copy.',
        question: 'Can you play 3 copies of [Hero File] Iron Man and 3 copies of [Antimatter] Iron Man in one deck?',
        answer: 'Yes. The title in brackets is part of the name, so these are different cards. The limit is 3 of each.',
      },
      {
        title: 'Expect a trick from the hand',
        text: [
          'Some cards work straight from the hand. [Covert Ops] Black Widow (BP01-002) can be discarded to give one of your characters −2000 Power this turn, even in the middle of a fight.',
          'You can’t play around everything. Try to know the one or two cards that would ruin your plan.',
        ],
        tip: 'Against Red, a lead of more than 2000 Power survives one Black Widow.',
        question: 'Your Hulk (4500) attacks a character with 3000 Power. Your opponent plays Red and has cards in hand. What could go wrong?',
        answer: 'Black Widow makes Hulk 2500, so he loses the fight and is retreated. If you can’t afford that, attack with a character you don’t mind losing first.',
      },
      {
        title: 'Game day',
        text: [
          'Check with the shop that the event is on, then pack 50 characters and 9 Rush Points. Bring the deck you have practised with, not the one you finished building last night.',
          'Watch your deck count. You draw 2 cards each turn, and 1 more with Base Deployment, so a full deck lasts about 15 turns.',
          'Between rounds, remember one thing that went well and one mistake. That is enough.',
        ],
        tip: 'If you don’t understand a card, ask to read it. It is normal, and it is better than guessing.',
        question: 'It’s your turn and you have 5 cards left in your deck. What happens if you keep using Base Deployment every turn?',
        answer: 'You use 3 cards this turn and the last 2 next turn, and you lose when the deck reaches 0. Without Base Deployment you get one more turn.',
      },
    ],
  },
]

/** One a day, in a loop, once the 14 lessons are done. */
const reviews: Lesson[] = [
  {
    title: 'War Machine on defence',
    text: [],
    question: '[Ordnance Barrage] War Machine (SD01-004) has 2000 Power. In the opponent’s Battle Phase they have 3 characters in BATTLE. How strong is he?',
    answer: '5000. He gets +1000 for each of their characters in BATTLE, but only during their Battle Phase. On your own turn he is back to 2000.',
    tip: 'He defends better than he attacks. Think twice before you use him to start a fight.',
  },
  {
    title: 'Black Widow opens a gap',
    text: [],
    question: '[Hourglass Bite] Black Widow (SD01-006) can be discarded in your Action Phase. What do you lose, and what do they lose?',
    answer: 'You retreat 1 of your BATTLE characters and 1 card in your BASE. They retreat 1 BATTLE character of Lv5 or below. Then you can attack through the gap.',
    tip: 'Use her when you still have an attacker that can reach the spot she opens.',
  },
  {
    title: 'The free Lv5 Hulk',
    text: [],
    question: '[Rage Exhaustion] Hulk (SD01-008) is Lv5. When can you call him for free?',
    answer: 'When nobody has a Lv4 or higher character on the field. His level drops by 2, so he counts as Lv3. Your own big characters turn this off too.',
    tip: 'Call him before your other big characters, not after.',
  },
  {
    title: 'Thor alone',
    text: [],
    question: '[Thunder Wrath] Thor (SD01-017) attacks twice if he is your only character in BATTLE. What is the risk?',
    answer: 'Your other three spots are empty, so the opponent can score a lot on their turn.',
    tip: 'He is best as a finisher, when two more attacks would win the game.',
  },
  {
    title: 'Loki stops an attack',
    text: [],
    question: 'A Human character attacks you. In the Counter Step you attach [God of Trick] Loki (SD04-001) to it from your hand. What happens?',
    answer: 'Its Range becomes 0, so it has no target it can reach and the battle ends. It also gets +1000 Power, which helps it if you attack it later.',
    tip: 'Check for the Human trait first. Loki can’t be attached to a character without it.',
  },
  {
    title: 'Skipping your Front',
    text: [],
    question: 'You attack with a Wing first and then want to attack with your Front. Can you?',
    answer: 'No. The order is Front, Wings, Back. When you go to the Wings, your Front loses its attack for the turn.',
    tip: 'If a Wing needs to go first, rearrange before the attacks begin.',
  },
  {
    title: 'Can he block that?',
    text: [],
    question: 'Your [Justice Descends] New Captain America (SD04-004) has BLOCK and stands at Back. Their Front, with Range 1, attacks your Front. Can he block?',
    answer: 'No. He can only take an attack that could have been aimed at him, and Range 1 doesn’t reach your Back.',
    tip: 'Put a blocker where their attackers can reach, usually on a Wing or at Front.',
  },
  {
    title: 'Silver Surfer pays you back',
    text: [],
    question: 'Why is [Cosmic Legacy] Silver Surfer (SD01-018) a good card to pay with?',
    answer: 'When he is retreated to pay for a call, you may put the top card of your deck face-down in BASE. Then he goes to the bottom of your deck. You pay 3 levels and get 1 back.',
    tip: 'Let him attack one turn, then use him to pay for a big character the next.',
  },
  {
    title: 'How to pay for Antimatter Iron Man',
    text: [],
    question: '[Antimatter] Iron Man (BP01-001) removes a character with a level up to the number of cards you paid with. You want to remove a Lv4. How do you pay his 6 levels?',
    answer: 'With at least 4 cards, for example a Lv3 and three face-down cards. Two Lv3 characters also make 6, but that is only 2 cards.',
    tip: 'Many small cards beat a few big ones here. Fill your BASE before you call him.',
  },
  {
    title: 'Thor refills your hand',
    text: [],
    question: 'You call [Hero Call] Thor (SD01-005) with two red cards in your BASE. What can you do?',
    answer: 'Retreat those 2 cards and draw 2. He is Lv3, so the call itself is free.',
    tip: 'Do it when your hand is empty. If you are about to pay for a Lv6, those BASE cards may be worth more where they are.',
  },
  {
    title: 'Rearranging new characters',
    text: [],
    question: 'You called a character to Back this turn. Can it attack from Front this turn?',
    answer: 'Yes. Rearranging at the start of the Battle Phase isn’t a move, so new characters can take part.',
    tip: 'You don’t need perfect positions while calling. Fix them all at once when the Battle Phase starts.',
  },
  {
    title: 'After a quiet first turn',
    text: [],
    question: 'You go first and call only Hulk to Front. Without special effects, how many points can the opponent score on their first turn?',
    answer: 'Up to 3, one for each character they can call. They need Range 2 at Front and Range 3 on the Wings. With only Range 1 characters, they have to go through Hulk.',
    tip: 'You get just one call on that turn, so make it a strong character at Front.',
  },
]

const lessons = stages.flatMap((s) => s.lessons)
const lessonAt = (index: number) =>
  index < lessons.length ? lessons[index] : reviews[(index - lessons.length) % reviews.length]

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
      { copies: 2, name: '[The Retaliator] Iron Man', code: 'SD01-014', level: 3 },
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
    ],
  },
]
const count = (cards: DeckCard[]) => cards.reduce((sum, c) => sum + c.copies, 0)
const deckCards = draftDeck.flatMap((d) => d.cards)
const bigCards = count(deckCards.filter((c) => c.level >= 5))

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

type Zone = 'Front' | 'Wing' | 'Back'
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

type Progress = {
  /** Lessons and reviews finished so far, which is also the index of the next one. */
  done: number
  streak: number
  /** Local date (YYYY-MM-DD) of the last finished lesson. */
  last: string
  /** Index of that lesson. */
  lesson: number
}
const PROGRESS_KEY = 'marvel-hero-rush-progress'
const NO_PROGRESS: Progress = { done: 0, streak: 0, last: '', lesson: 0 }

const isCount = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0
const parseProgress = (raw: string | null): Progress => {
  try {
    const p = JSON.parse(raw ?? '') as Partial<Progress> | null
    if (p && isCount(p.done) && isCount(p.streak) && isCount(p.lesson) && typeof p.last === 'string') {
      return { done: p.done, streak: p.streak, last: p.last, lesson: p.lesson }
    }
  } catch {
    // Missing or broken data: start over.
  }
  return NO_PROGRESS
}

/** The user's own calendar day, not UTC. */
const localDay = (offset = 0) => {
  const now = new Date()
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function LessonBody(props: { lesson: Lesson }) {
  return (
    <>
      <For each={props.lesson.text}>{(t) => <p>{t}</p>}</For>
      <Show when={props.lesson.text.length > 0}>
        <p class={styles.tip}>
          <strong>Tip:</strong> {props.lesson.tip}
        </p>
      </Show>
      <div class={styles.quiz}>
        <p>
          <strong>{props.lesson.question}</strong>
        </p>
        <details>
          <summary>Show the answer</summary>
          <p>{props.lesson.answer}</p>
          {/* A review's tip can give the answer away. */}
          <Show when={props.lesson.text.length === 0}>
            <p>
              <strong>Tip:</strong> {props.lesson.tip}
            </p>
          </Show>
        </details>
      </div>
    </>
  )
}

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
        <p>To hit their Front you need Range 1 from Front, 2 from a Wing and 3 from Back. Add 1 for their Wings and 2 for their Back.</p>
      </div>
    </div>
  )
}

function MarvelHeroRush() {
  const [progress, setProgress] = createSignal<Progress>(NO_PROGRESS)
  const [today, setToday] = createSignal('')
  const [yesterday, setYesterday] = createSignal('')
  const [ready, setReady] = createSignal(false)
  const [saveFailed, setSaveFailed] = createSignal(false)
  /** The user asked for another lesson after finishing today's. */
  const [keepGoing, setKeepGoing] = createSignal(false)
  let card: HTMLElement | undefined

  onMount(() => {
    const updateDay = () => {
      if (localDay() === today()) return
      setToday(localDay())
      setYesterday(localDay(-1))
      setKeepGoing(false)
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === PROGRESS_KEY || e.key === null) setProgress(parseProgress(e.key === null ? null : e.newValue))
    }
    try {
      setProgress(parseProgress(localStorage.getItem(PROGRESS_KEY)))
    } catch {
      setSaveFailed(true)
    }
    updateDay()
    setReady(true)
    // A phone tab can stay open overnight: start the new day when it is shown again.
    document.addEventListener('visibilitychange', updateDay)
    window.addEventListener('storage', onStorage)
    onCleanup(() => {
      document.removeEventListener('visibilitychange', updateDay)
      window.removeEventListener('storage', onStorage)
    })
  })

  const save = (next: Progress) => {
    setProgress(next)
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(next))
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }

  const finished = () => ready() && !keepGoing() && progress().last === today() && progress().done === progress().lesson + 1
  const index = () => (finished() ? progress().lesson : progress().done)
  const isReview = () => index() >= lessons.length
  const label = () => (isReview() ? 'Daily review' : `Day ${index() + 1} of ${lessons.length}`)
  const streak = () => (progress().last !== '' && [today(), yesterday()].includes(progress().last) ? progress().streak : 0)
  const learned = () => Math.min(progress().done, lessons.length)

  const focusCard = () => {
    card?.focus({ preventScroll: true })
    card?.scrollIntoView({ block: 'start' })
  }
  const finish = () => {
    const p = progress()
    // Read the date again, in case the page has been open since before midnight.
    const day = localDay()
    const next = p.last === day ? p.streak : p.last === localDay(-1) ? p.streak + 1 : 1
    setToday(day)
    setYesterday(localDay(-1))
    setKeepGoing(false)
    save({ done: p.done + 1, streak: next, last: day, lesson: p.done })
    card?.focus({ preventScroll: true })
  }
  const another = () => {
    setKeepGoing(true)
    focusCard()
  }
  const startFrom = (lesson: number) => {
    save({ ...progress(), done: lesson })
    setKeepGoing(true)
    focusCard()
  }

  return (
    <main class={styles.page}>
      <Title>Marvel Hero Rush: a lesson a day</Title>

      <header class={styles.header}>
        <h1 class={styles.title}>Marvel Hero Rush</h1>
        <p class={styles.lead}>One short lesson a day to learn the card game, and a quick reference for when you play.</p>
        <nav class={styles.jump} aria-label="On this page">
          <a href="#journey">Journey</a>
          <a href="#range">Range helper</a>
          <a href="#table">At the table</a>
          <a href="#decks">Decks</a>
        </nav>
      </header>

      <section class={styles.today} ref={card} tabindex="-1" aria-labelledby="today-title">
        <p class={styles.day}>
          <span>{label()}</span>
          <Show when={streak() > 0}>
            <span>
              {streak()}-day streak
            </span>
          </Show>
        </p>
        <h2 id="today-title">{lessonAt(index()).title}</h2>
        {/* Keyed, so an opened answer closes again for the next lesson. */}
        <Show when={{ index: index(), lesson: lessonAt(index()) }} keyed>
          {(current) => <LessonBody lesson={current.lesson} />}
        </Show>
        <div class={styles.actions}>
          <Show
            when={finished()}
            fallback={
              <button type="button" class={styles.primary} disabled={!ready()} onClick={finish}>
                Done for today
              </button>
            }
          >
            <p>
              <strong>Done.</strong> Tomorrow: {lessonAt(progress().done).title}.
            </p>
            <button type="button" class={styles.secondary} onClick={another}>
              Do it now
            </button>
          </Show>
        </div>
        <Show when={saveFailed()}>
          <p role="alert">Your browser didn’t save this, so your progress will be lost when you close the page.</p>
        </Show>
      </section>

      <section class={styles.section} id="journey">
        <h2>The 14-day journey</h2>
        <p>
          {learned()} of {lessons.length} done. If you miss a day, you continue where you stopped. After day {lessons.length} you
          get one review question a day. Progress is saved in this browser.
        </p>
        <div class={styles.bar} aria-hidden="true">
          <span style={{ width: `${(learned() / lessons.length) * 100}%` }} />
        </div>
        <For each={stages}>
          {(stage) => (
            <>
              <h3>{stage.name}</h3>
              <p>{stage.goal}</p>
              <ol class={styles.lessons}>
                <For each={stage.lessons}>
                  {(lesson) => {
                    const i = lessons.indexOf(lesson)
                    return (
                      <li>
                        <details>
                          <summary>
                            <span class={styles.number} classList={{ [styles.done]: i < progress().done }}>
                              {i < progress().done ? '✓' : i + 1}
                            </span>
                            {lesson.title}
                            <Show when={i < progress().done}>
                              <span class={styles.srOnly}> (done)</span>
                            </Show>
                          </summary>
                          <div class={styles.lessonBody}>
                            <LessonBody lesson={lesson} />
                            <Show when={ready() && i !== progress().done}>
                              <button type="button" class={styles.secondary} onClick={() => startFrom(i)}>
                                Continue from this lesson
                              </button>
                            </Show>
                          </div>
                        </details>
                      </li>
                    )
                  }}
                </For>
              </ol>
            </>
          )}
        </For>
      </section>

      <section class={styles.section} id="range">
        <h2>Range helper</h2>
        <p>Tap your character’s spot and its Range to see what it can attack.</p>
        <RangeHelper />
      </section>

      <section class={styles.section} id="table">
        <h2>At the table</h2>
        <h3>Your turn</h3>
        <ol class={styles.list}>
          <For each={phases}>
            {(p) => (
              <li>
                <strong>{p.name}.</strong> {p.text}
              </li>
            )}
          </For>
        </ol>

        <h3>Calling a character</h3>
        <ul class={styles.list}>
          <li>Lv1 to Lv3: free.</li>
          <li>Lv4 and up: retreat cards from your field that add up to exactly that level.</li>
          <li>A face-down card in BASE counts as Lv1.</li>
          <li>Counter calls cost the same.</li>
        </ul>

        <h3>Before you end your turn</h3>
        <ul class={styles.list}>
          <For each={endOfTurn}>{(q) => <li>{q}</li>}</For>
        </ul>

        <h3>Words on the cards</h3>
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

      <section class={styles.section} id="decks">
        <h2>Decks</h2>
        <h3>A first Red-Blue deck</h3>
        <p>
          Two starter decks, SD01 Reality and SD03 Space, make this {count(deckCards)}-card deck. It is a draft and hasn’t been tested
          yet. Check that your SD03 has these copies, and play plain SD01 until you own both.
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
            <strong>Too slow?</strong> There are {bigCards} cards of Lv5 or Lv6. If they get stuck in your hand, take out one or two.
          </li>
        </ul>

        <h3>What to buy next</h3>
        <p>
          Get SD03 first, then singles: [Covert Ops] Black Widow (BP01-002), [Antimatter] Iron Man (BP01-001) and Thor (BP01-011).
          They are all in the{' '}
          <a href="https://mhrdecklab.com/decks/red-blue">Red-Blue list that won in Surabaya</a> on 29 November 2026.
        </p>
        <p>
          Prefer Red-Green? Buy SD04 Time instead. It gives you a New Captain America with BLOCK and a Loki that can stop an attack
          from your hand.
        </p>

        <h3>Cards to expect</h3>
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

        <h3>What people play</h3>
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
        <p>
          Watch out for Doombots (Green + Purple). They won in Depok in December, after the Doomsday set came out. For newer results,
          see <a href="https://mhrdecklab.com/decks/meta">the meta page on MHR Deck Lab</a>. They also have{' '}
          <a href="https://mhrdecklab.com/learn/">more lessons</a>.
        </p>
      </section>

      <p class={styles.note}>
        A fan page, compiled from my own notes on 29 December 2026. If anything here differs from the official Comprehensive Rules,
        follow the official rules.
      </p>
    </main>
  )
}

export default MarvelHeroRush
