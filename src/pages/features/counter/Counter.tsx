import { createSignal } from 'solid-js'
import { A } from '@solidjs/router'
import styles from './Counter.module.css'

function Counter() {
  const [count, setCount] = createSignal(0)

  return (
    <main class={styles.counter}>
      <A href="/" class={styles.backLink}>← Home</A>
      <h1>Counter</h1>
      <button
        class={styles.counterBtn}
        onClick={() => setCount((c) => c + 1)}
      >
        Count is {count()}
      </button>
    </main>
  )
}

export default Counter
