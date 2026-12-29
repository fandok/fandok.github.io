/** One day's reading. Reviews are the same shape, without the longer text. */
export type Lesson = { title: string; text: string[]; tip: string; question: string; answer: string }
type Stage = { name: string; goal: string; lessons: Lesson[] }

// Rules checked against the English Comprehensive Rules 1.03, card effects against the printed text.
export const stages: Stage[] = [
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

export const lessons = stages.flatMap((s) => s.lessons)
export const lessonAt = (index: number) =>
  index < lessons.length ? lessons[index] : reviews[(index - lessons.length) % reviews.length]
