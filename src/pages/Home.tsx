import { For } from 'solid-js'
import { A } from '@solidjs/router'
import styles from './Home.module.css'

type Feature = { path: string; title: string; description: string; external?: boolean }

const features: Feature[] = [
  {
    path: '/counter',
    title: 'Counter',
    description: 'A simple stateful counter.',
  },
  {
    path: '/workout-plan',
    title: 'Workout Plan',
    description: '15-week training plan for a 10km race.',
  },
  {
    path: '/kyc',
    title: 'Know Your Colleague',
    description: 'Padel, games, travel, series, and family — a KYC deck.',
    // A standalone page (public/kyc.html) outside the app: load it with a normal navigation.
    external: true,
  },
  {
    path: '/padel-level',
    title: 'Padel Level Check',
    description: 'Self-assess your padel level (1.0–5.5) and share the result.',
  },
  {
    path: '/lomba-sihir',
    title: 'Lomba Sihir Setlist',
    description: 'Likely concert setlist with your own lyrics, saved for offline.',
  },
  {
    path: '/sea-kickoff-rosters',
    title: 'Valorant Indo Roster List',
    description: 'Indonesian Valorant Riot IDs cross-checked against vlr.gg and Liquipedia.',
  },
]

function Home() {
  return (
    <main class={styles.home}>
      <div class={styles.header}>
        <h1>fandok's lab</h1>
        <p>A collection of mini features and experiments.</p>
      </div>
      <ul class={styles.featureGrid}>
        <For each={features}>
          {(f) => (
            <li>
              <A href={f.path} class={styles.featureCard} rel={f.external ? 'external' : undefined}>
                <h2>{f.title}</h2>
                <p>{f.description}</p>
              </A>
            </li>
          )}
        </For>
      </ul>
    </main>
  )
}

export default Home
