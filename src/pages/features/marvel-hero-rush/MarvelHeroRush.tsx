import { createSignal, For, onMount, Show } from 'solid-js'
import { Title } from '@solidjs/meta'
import { A } from '@solidjs/router'
import LessonBody from './LessonBody'
import { lessonAt, lessons } from './lessonData'
import { useProgress } from './progress'
import styles from './MarvelHeroRush.module.css'

const guides = [
  { path: '/marvel-hero-rush/lessons', name: 'Lessons and practice', text: 'All 14 lessons, plus practice turns to solve.' },
  { path: '/marvel-hero-rush/rules', name: 'Rules', text: 'Turn order, costs, the range helper and card words.' },
  { path: '/marvel-hero-rush/play-red', name: 'How to play Red', text: 'Tricks and a game plan for the SD01 starter deck.' },
  { path: '/marvel-hero-rush/decks', name: 'Decks', text: 'A first Red-Blue deck, pack odds and what to buy.' },
  { path: '/marvel-hero-rush/meta', name: 'Meta and matchups', text: 'What people play, and how to answer it.' },
]

const reminders = [
  'Fill Front first.',
  'Use Base Deployment every turn.',
  'Plan the attack order before you start: Front, Wings, Back.',
  'Before attacking, ask what they could counter call.',
  'Before ending your turn, check which of your empty spots they can reach.',
  'Don’t hold too many Lv5 and Lv6 cards.',
  'Watch your deck count. Running out loses the game.',
]

const PREP_KEY = 'marvel-hero-rush-prep'
/** Ticks are saved by id, so the text can change without losing them. */
const prep = [
  { id: 'confirm', text: 'Message Ogre Gandaria (Ogre Neverland) to confirm the weekly is on. On 29 December their calendar showed only December.' },
  { id: 'sd03', text: 'Buy the SD03 Space starter deck and check its card counts against the draft deck.' },
  { id: 'practice', text: 'Play about five games with the Red-Blue draft and five with pure SD01. Bring whichever feels smoother.' },
  { id: 'pack', text: 'Bring 50 characters and 9 Rush Points.' },
]

const collection = [
  { colour: 'Red', cards: 'The complete 50-card SD01 Reality deck' },
  { colour: 'Yellow', cards: 'Vision (SD02-009), Sentinels (BP02-019)' },
  { colour: 'Green', cards: 'M’Baku (BP02-040)' },
  { colour: 'Orange', cards: 'Professor X (BP02-054), Doctor Strange (BP02-059), Franklin Richards (BP02-064)' },
  { colour: 'Promo', cards: 'Doctor Doom (TB02-001). I couldn’t check his colour.' },
]

/** The saved ticks, or null when storage is blocked. */
const readTicks = (): string[] | null => {
  let raw: string | null
  try {
    raw = localStorage.getItem(PREP_KEY)
  } catch {
    return null
  }
  try {
    const saved: unknown = JSON.parse(raw ?? '[]')
    if (Array.isArray(saved)) return saved.filter((id) => typeof id === 'string')
  } catch {
    // Broken data: start with nothing ticked.
  }
  return []
}

function PrepChecklist() {
  const [ticked, setTicked] = createSignal<string[]>([])

  onMount(() => setTicked(readTicks() ?? []))
  const toggle = (id: string, on: boolean) => {
    // Start from the saved list, so ticks made in another tab are kept.
    const others = (readTicks() ?? ticked()).filter((i) => i !== id)
    setTicked(on ? [...others, id] : others)
    try {
      localStorage.setItem(PREP_KEY, JSON.stringify(ticked()))
    } catch {
      // The tick still works until the page is closed.
    }
  }

  return (
    <ul class={styles.checklist}>
      <For each={prep}>
        {(item) => (
          <li>
            <label>
              <input
                type="checkbox"
                checked={ticked().includes(item.id)}
                onChange={(e) => toggle(item.id, e.currentTarget.checked)}
              />
              <span>{item.text}</span>
            </label>
          </li>
        )}
      </For>
    </ul>
  )
}

function MarvelHeroRush() {
  const { progress, ready, saveFailed, finished, index, streak, finish, keepGoing } = useProgress()
  let card: HTMLElement | undefined

  const label = () => (index() >= lessons.length ? 'Daily review' : `Day ${index() + 1} of ${lessons.length}`)
  const done = () => {
    finish()
    card?.focus({ preventScroll: true })
  }
  const another = () => {
    keepGoing()
    card?.focus({ preventScroll: true })
    card?.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <Title>Marvel Hero Rush: a lesson a day</Title>
      <h1 class={styles.title}>Marvel Hero Rush</h1>
      <p class={styles.lead}>One short lesson a day to learn the card game, and guides for when you play.</p>

      <section class={styles.today} id="today" ref={card} tabindex="-1" aria-labelledby="today-title">
        <p class={styles.day}>
          <span>{label()}</span>
          <Show when={streak() > 0}>
            <span>{streak()}-day streak</span>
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
              <button type="button" class={styles.primary} disabled={!ready()} onClick={done}>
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

      <section class={styles.section}>
        <h2>Guides</h2>
        <ul class={styles.guides}>
          <For each={guides}>
            {(g) => (
              <li>
                <A href={g.path}>
                  <strong>{g.name}</strong>
                  <span>{g.text}</span>
                </A>
              </li>
            )}
          </For>
        </ul>
      </section>

      <section class={styles.section}>
        <h2>Quick reminders for the table</h2>
        <ol class={styles.list}>
          <For each={reminders}>{(r) => <li>{r}</li>}</For>
        </ol>
      </section>

      <section class={styles.section} id="prep">
        <h2>My prep</h2>
        <h3>Before Monday, 4 January 2027</h3>
        <PrepChecklist />
        <p>
          The 30 November weekly started at 19.00 WIB and cost Rp60,000: Swiss rounds, Constructed decks. Check{' '}
          <a href="https://www.ogreneverland.com/toko/turnamen">Ogre’s tournament page</a> for the next one. If I don’t get SD03 in
          time, I’ll bring pure SD01.
        </p>

        <h3>My cards</h3>
        <p>57 so far. The loose Yellow, Green and Orange cards don’t fit a Red-Blue deck, so I’m keeping them for trades.</p>
        <dl class={styles.words}>
          <For each={collection}>
            {(c) => (
              <div>
                <dt>{c.colour}</dt>
                <dd>{c.cards}</dd>
              </div>
            )}
          </For>
        </dl>

        <h3>My drills</h3>
        <p>
          12 out of 12 so far. Next up: the{' '}
          <A href="/marvel-hero-rush/lessons#practice">practice turns</A>, which I haven’t answered yet.
        </p>
      </section>
    </>
  )
}

export default MarvelHeroRush
