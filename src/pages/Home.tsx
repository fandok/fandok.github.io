import { For, Show } from 'solid-js'
import { A } from '@solidjs/router'
import styles from './Home.module.css'

type Feature = {
  path: string
  title: string
  description: string
  emoji: string
  tags: string[]
  isNew?: boolean
  /** A standalone page outside the app (served from public/): load it with a normal navigation. */
  external?: boolean
}

const features: Feature[] = [
  {
    path: '/marvel-hero-rush',
    title: 'Marvel Hero Rush',
    description: 'Learn the card game with one short lesson a day, plus a range helper and a quick reference for the table.',
    emoji: '🃏',
    tags: ['Daily', 'Card game', 'Progress'],
    isNew: true,
  },
  {
    path: '/engineering-guide',
    title: 'Daily Engineering Guide',
    description: 'A reading guide for the working day: from picking up a task to PR, UAT, testing and deploy.',
    emoji: '📖',
    tags: ['Guide', 'Engineering'],
    isNew: true,
  },
  {
    path: '/padel-americano',
    title: 'Padel Americano Organizer',
    description: 'Rotating partners, points or tennis scoring, and a live leaderboard for 4 to 24 players.',
    emoji: '🏆',
    tags: ['Tool', 'Schedule', 'Leaderboard'],
    isNew: true,
  },
  {
    path: '/conan-watch-order',
    title: 'Detective Conan Watch Order',
    description: 'Every episode, movie and special in order, with what Netflix Indonesia has and a tracker for what you’ve watched.',
    emoji: '🔎',
    tags: ['Guide', 'Netflix ID', 'Progress'],
    isNew: true,
  },
  {
    path: '/marvel-ultimate-alliance',
    title: 'Marvel: Ultimate Alliance on PC',
    description: 'Install the 2006 PC version on Windows 10/11, add the OCP 2.4 mod and set up a gamepad.',
    emoji: '🎮',
    tags: ['Guide', 'Windows', 'Gamepad'],
    isNew: true,
  },
  {
    path: '/doom3-swift',
    title: 'Doom 3 in Swift',
    description: 'A plan to rewrite the Doom 3 GPL engine in Swift and Metal for Apple Silicon Macs.',
    emoji: '🔧',
    tags: ['Plan', 'Swift', 'Metal'],
  },
  {
    path: '/padel-level',
    title: 'Padel Level Check',
    description: 'Self-assess your padel level (1.0–5.5) and share the result.',
    emoji: '🎾',
    tags: ['Quiz', 'EN / ID', 'Share image'],
  },
  {
    path: '/padel-elo',
    title: 'Padel Elo Proposal',
    description: 'An Elo rating for padel doubles, with mixed pairs and a gender offset.',
    emoji: '📈',
    tags: ['Interactive', 'Rating'],
  },
  {
    path: '/sea-kickoff-rosters',
    title: 'Valorant Indo Roster List',
    description: 'Indonesian Valorant Riot IDs cross-checked against vlr.gg and Liquipedia.',
    emoji: '🎯',
    tags: ['346 players', 'Filters'],
  },
  {
    path: '/workout-plan',
    title: 'Workout Plan',
    description: '15-week training plan for a 10km race.',
    emoji: '🏃',
    tags: ['15 weeks'],
  },
  {
    path: '/kyc',
    title: 'Know Your Colleague',
    description: 'Padel, games, travel, series, and family — a KYC deck.',
    emoji: '🪪',
    tags: ['Slides'],
    external: true,
  },
  {
    path: '/benchmark',
    title: 'Benchmark',
    description: 'How the React → SolidStart migration and this redesign changed load time and size.',
    emoji: '⚡',
    tags: ['Charts'],
  },
  {
    path: '/counter',
    title: 'Counter',
    description: 'A simple stateful counter.',
    emoji: '🔢',
    tags: ['Starter'],
  },
]

function Home() {
  return (
    <main class={styles.home}>
      <section class={styles.hero}>
        <p class={styles.kicker}>Personal playground</p>
        <h1 class={styles.title}>
          fandok's <span class={styles.gradient}>lab</span>
        </h1>
        <p class={styles.lead}>
          A collection of mini features and experiments: small tools and guides for padel, esports, games, anime, training and engineering.
        </p>
        <p class={styles.meta}>
          {features.length} experiments · fully prerendered, works without waiting for JavaScript
        </p>
      </section>

      <ul class={styles.grid}>
        <For each={features}>
          {(f) => (
            <li>
              <A href={f.path} class={styles.card} rel={f.external ? 'external' : undefined}>
                <span class={styles.icon} aria-hidden="true">
                  {f.emoji}
                </span>
                <span class={styles.body}>
                  <span class={styles.cardTitle}>
                    <h2>{f.title}</h2>
                    <Show when={f.isNew}>
                      <span class={styles.new}>New</span>
                    </Show>
                  </span>
                  <p>{f.description}</p>
                  <span class={styles.tags}>
                    <For each={f.tags}>{(t) => <span class={styles.tag}>{t}</span>}</For>
                  </span>
                </span>
                <span class={styles.arrow} aria-hidden="true">
                  {f.external ? '↗' : '→'}
                </span>
              </A>
            </li>
          )}
        </For>
      </ul>
    </main>
  )
}

export default Home
