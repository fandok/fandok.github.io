import { For, Show } from 'solid-js'
import type { Lesson } from './lessonData'
import styles from './MarvelHeroRush.module.css'

/** One lesson's text, tip and question. The answer stays hidden until it is opened. */
export default function LessonBody(props: { lesson: Lesson }) {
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
