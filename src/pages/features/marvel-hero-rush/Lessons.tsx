import { For, Show } from 'solid-js'
import { Title } from '@solidjs/meta'
import { useNavigate } from '@solidjs/router'
import LessonBody from './LessonBody'
import { lessons, stages } from './lessonData'
import { useProgress } from './progress'
import styles from './MarvelHeroRush.module.css'

function Lessons() {
  const { progress, ready, learned, startFrom } = useProgress()
  const navigate = useNavigate()
  const continueFrom = (lesson: number) => {
    startFrom(lesson)
    navigate('/marvel-hero-rush#today')
  }

  return (
    <>
      <Title>Lessons and practice · Marvel Hero Rush</Title>
      <h1 class={styles.title}>Lessons and practice</h1>
      <p class={styles.lead}>
        {learned()} of {lessons.length} lessons done. If you miss a day, you continue where you stopped. After day {lessons.length}{' '}
        you get one review question a day.
      </p>
      <div class={styles.bar} aria-hidden="true">
        <span style={{ width: `${(learned() / lessons.length) * 100}%` }} />
      </div>
      <For each={stages}>
        {(stage) => (
          <section class={styles.section}>
            <h2>{stage.name}</h2>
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
                            <button type="button" class={styles.secondary} onClick={() => continueFrom(i)}>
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
          </section>
        )}
      </For>

      <section class={styles.section} id="practice">
        <h2>Practice turns</h2>
        <p>Work out your own answer before you open the suggested one.</p>

        <h3>Score on your first turn</h3>
        <p>
          You go second. The opponent has only a Lv3 with 3500 Power at Front. You hold [Rage Exhaustion] Hulk (SD01-008), [Hero File]
          Iron Man (SD01-012), [Hero File] Hulk (SD01-013), Silver Surfer (SD01-018) and two other cards. How do you play this turn?
        </p>
        <details class={styles.answer}>
          <summary>Show the answer</summary>
          <ol class={styles.list}>
            <li>Put a spare card face-down in BASE and draw.</li>
            <li>Call [Rage Exhaustion] Hulk for free.</li>
            <li>Retreat him and the face-down card to call Iron Man onto a Wing: 5 + 1 = 6.</li>
            <li>Call [Hero File] Hulk to Front.</li>
            <li>Hulk beats their Front, 4500 to 3500. Iron Man then hits the empty Front with Range 2, for 1 Rush Point.</li>
          </ol>
          <p>The risk: your other Wing and your Back are empty on their turn.</p>
          <p>
            Silver Surfer on the Wing also scores that point and costs nothing. Iron Man leaves you a stronger character for their
            turn.
          </p>
        </details>

        <h3>Your opening turn</h3>
        <p>
          You go first and draw [Hero File] Hulk (SD01-013), Silver Surfer (SD01-018), [The Devastator] Hulk (SD01-015), [Hero File]
          Iron Man (SD01-012), [Self-Destruct Program] Iron Man (SD01-001) and [The Retaliator] Black Panther (SD01-011).
        </p>
        <p>
          <strong>Which cards do you keep, and which do you swap?</strong>
        </p>
        <details class={styles.answer}>
          <summary>Show the answer</summary>
          <p>
            Keep the three low cards. Swap both Iron Men, because you can’t pay for Lv6 cards early. Black Panther could go either
            way: useful as a counter later, but slow.
          </p>
        </details>
        <p>
          <strong>Which card goes face-down, who do you call, and to which spot?</strong>
        </p>
        <details class={styles.answer}>
          <summary>Show the answer</summary>
          <p>
            Put down the card you are least likely to use soon, usually a Lv6. It becomes 1 level of payment and draws you a card.
            Call [Hero File] Hulk to Front.
          </p>
        </details>
        <p>
          <strong>What is the most the opponent can score on their first turn, and what would they need?</strong>
        </p>
        <details class={styles.answer}>
          <summary>Show the answer</summary>
          <p>
            Up to 3, without special effects: they can call 3 characters and you have 3 empty spots. They need Range 2 or more at
            Front and Range 3 on both Wings. With only Range 1 characters, they can’t get past Hulk at Front.
          </p>
        </details>
      </section>
    </>
  )
}

export default Lessons
