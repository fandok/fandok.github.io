import { ErrorBoundary, type JSX } from 'solid-js'
import styles from './Site.module.css'

/** A route's code chunk could not be downloaded: a redeploy renamed it, or the visitor is offline. */
function isChunkError(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err)
  return /dynamically imported module|Importing a module script failed|error loading dynamically|Unable to preload|Failed to fetch/i.test(msg)
}

/**
 * Shows a message instead of a blank page when a route throws. SolidStart already reloads once when a
 * route's chunk fails to load (after a deploy); this is what a second failure within 10 s ends up as.
 */
export default function RouteError(props: { children: JSX.Element }) {
  return (
    <ErrorBoundary
      fallback={(err) => (
        <main class={styles.error}>
          <h1>This page didn't load</h1>
          <p>
            {isChunkError(err)
              ? 'Part of the page could not be downloaded. Check your connection and try again.'
              : 'Something went wrong.'}
          </p>
          <button type="button" onClick={() => window.location.reload()}>
            Try again
          </button>
        </main>
      )}
    >
      {props.children}
    </ErrorBoundary>
  )
}
