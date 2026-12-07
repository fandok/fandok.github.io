import { createSignal, onMount } from 'solid-js'
import { A } from '@solidjs/router'
import styles from './Site.module.css'

export default function SiteFooter() {
  // Prerendered at build time: refresh the year in the browser.
  const [year, setYear] = createSignal(new Date().getFullYear())
  onMount(() => setYear(new Date().getFullYear()))
  return (
    <footer class={styles.footer}>
      <span>© {year()} fandok</span>
      <span>
        Built with <a href="https://start.solidjs.com" target="_blank" rel="noreferrer">SolidStart</a>,
        prerendered for GitHub Pages
      </span>
      <A href="/benchmark">How fast is it?</A>
    </footer>
  )
}
