import { createEffect, For, type ParentProps } from 'solid-js'
import { A, useLocation } from '@solidjs/router'
import styles from './MarvelHeroRush.module.css'

const pages = [
  { path: '/marvel-hero-rush', name: 'Today' },
  { path: '/marvel-hero-rush/lessons', name: 'Lessons' },
  { path: '/marvel-hero-rush/rules', name: 'Rules' },
  { path: '/marvel-hero-rush/play-red', name: 'Play Red' },
  { path: '/marvel-hero-rush/decks', name: 'Decks' },
  { path: '/marvel-hero-rush/meta', name: 'Meta' },
]

/** Navigation and footnote around every Marvel Hero Rush page. */
function Layout(props: ParentProps) {
  const location = useLocation()
  let nav: HTMLElement | undefined

  createEffect(() => {
    // On a phone the links scroll sideways: keep the current one in view.
    const path = location.pathname.replace(/\/$/, '')
    const link = nav?.querySelector<HTMLElement>(`a[href="${path}"]`)
    if (nav && link) nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2
  })

  return (
    <main class={styles.page}>
      <nav class={styles.pages} ref={nav} aria-label="Marvel Hero Rush">
        <For each={pages}>
          {(p) => (
            <A href={p.path} end activeClass={styles.current}>
              {p.name}
            </A>
          )}
        </For>
      </nav>
      {props.children}
      <p class={styles.note}>
        A fan page, compiled from my own notes on 29 December 2026. If anything here differs from the official Comprehensive Rules,
        follow the official rules. More lessons and decks are on <a href="https://mhrdecklab.com">MHR Deck Lab</a>, an unofficial fan
        project.
      </p>
    </main>
  )
}

export default Layout
