import { A } from '@solidjs/router'
import styles from './Site.module.css'

export default function SiteHeader() {
  return (
    <header class={styles.header}>
      <A href="/" class={styles.brand} aria-label="Edogawa, home">
        <span class={styles.mark} aria-hidden="true">
          E
        </span>
        Edogawa
      </A>
      <nav class={styles.nav} aria-label="Site">
        <A href="/" end class={styles.navLink} activeClass={styles.active}>
          Experiments
        </A>
        <A href="/benchmark" class={styles.navLink} activeClass={styles.active}>
          Benchmark
        </A>
      </nav>
    </header>
  )
}
