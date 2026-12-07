import { A } from '@solidjs/router'
import styles from './NotFound.module.css'

function NotFound() {
  return (
    <main class={styles.notFound}>
      <h1>404</h1>
      <p>This page doesn't exist.</p>
      <A href="/">← Home</A>
    </main>
  )
}

export default NotFound
