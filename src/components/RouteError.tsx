import { createEffect, ErrorBoundary, on, type JSX } from 'solid-js'
import { isServer } from 'solid-js/web'
import { useLocation } from '@solidjs/router'
import styles from './Site.module.css'

/** A route's code chunk could not be downloaded: a redeploy renamed it, or the visitor is offline. */
function isChunkError(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err)
  return /dynamically imported module|Importing a module script failed|error loading dynamically|Unable to preload/i.test(msg)
}

function Fallback(props: { error: unknown; reset: () => void }) {
  // The boundary wraps every route: clear the error when the visitor goes to another page.
  const location = useLocation()
  createEffect(on(() => location.pathname, () => props.reset(), { defer: true }))

  return (
    <main class={styles.error}>
      <h1>This page didn't load</h1>
      <p>
        {isChunkError(props.error)
          ? 'Part of the page could not be downloaded. Check your connection and try again.'
          : 'Something went wrong.'}
      </p>
      <button type="button" onClick={() => window.location.reload()}>
        Try again
      </button>
    </main>
  )
}

/**
 * Shows a message instead of a blank page when a route throws in the browser. SolidStart already
 * reloads once when a route's chunk fails to load (after a deploy); this is what a second failure
 * within 10 s ends up as.
 */
export default function RouteError(props: { children: JSX.Element }) {
  return (
    <ErrorBoundary
      fallback={(err, reset) => {
        // During the production prerender, let the error fail the build instead of shipping this
        // fallback as the page. (In dev SSR the fallback is more useful.)
        if (isServer && import.meta.env.PROD) throw err
        if (isServer) console.error(err)
        return <Fallback error={err} reset={reset} />
      }}
    >
      {props.children}
    </ErrorBoundary>
  )
}
