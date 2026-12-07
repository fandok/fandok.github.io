import { createSignal } from 'solid-js'
import { Button } from '@kobalte/core/button'
import styles from './Counter.module.css'

function Counter() {
  const [count, setCount] = createSignal(0)

  return (
    <main class={styles.counter}>
      <h1>Counter</h1>
      <Button
        class={styles.counterBtn}
        onClick={() => setCount((c) => c + 1)}
      >
        Count is {count()}
      </Button>
    </main>
  )
}

export default Counter
