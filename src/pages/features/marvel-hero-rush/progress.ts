import { createSignal, onCleanup, onMount } from 'solid-js'
import { lessons } from './lessonData'

type Progress = {
  /** Lessons and reviews finished so far, which is also the index of the next one. */
  done: number
  streak: number
  /** Local date (YYYY-MM-DD) of the last finished lesson. */
  last: string
  /** Index of that lesson. */
  lesson: number
}
const PROGRESS_KEY = 'marvel-hero-rush-progress'
const NO_PROGRESS: Progress = { done: 0, streak: 0, last: '', lesson: 0 }

const isCount = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0
const parseProgress = (raw: string | null): Progress => {
  try {
    const p = JSON.parse(raw ?? '') as Partial<Progress> | null
    if (p && isCount(p.done) && isCount(p.streak) && isCount(p.lesson) && typeof p.last === 'string') {
      return { done: p.done, streak: p.streak, last: p.last, lesson: p.lesson }
    }
  } catch {
    // Missing or broken data: start over.
  }
  return NO_PROGRESS
}

/** The user's own calendar day, not UTC. */
const localDay = (offset = 0) => {
  const now = new Date()
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Shared by the hub and the lessons page, so they agree when you move between them.
// Only event handlers and onMount write these, never the prerender.
const [progress, setProgress] = createSignal<Progress>(NO_PROGRESS)
const [today, setToday] = createSignal('')
const [yesterday, setYesterday] = createSignal('')
const [ready, setReady] = createSignal(false)
const [saveFailed, setSaveFailed] = createSignal(false)
/** The user asked for another lesson after finishing today's. */
const [keepGoing, setKeepGoing] = createSignal(false)

const save = (next: Progress) => {
  setProgress(next)
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next))
    setSaveFailed(false)
  } catch {
    setSaveFailed(true)
  }
}

const finished = () => ready() && !keepGoing() && progress().last === today() && progress().done === progress().lesson + 1
/** The lesson to show today. */
const index = () => (finished() ? progress().lesson : progress().done)
const streak = () => (progress().last !== '' && [today(), yesterday()].includes(progress().last) ? progress().streak : 0)
const learned = () => Math.min(progress().done, lessons.length)

const finish = () => {
  const p = progress()
  // Read the date again, in case the page has been open since before midnight.
  const day = localDay()
  const next = p.last === day ? p.streak : p.last === localDay(-1) ? p.streak + 1 : 1
  setToday(day)
  setYesterday(localDay(-1))
  setKeepGoing(false)
  save({ done: p.done + 1, streak: next, last: day, lesson: p.done })
}
const startFrom = (lesson: number) => {
  save({ ...progress(), done: lesson })
  setKeepGoing(true)
}

/** Lesson progress, saved in this browser. Call it from a component: it loads the saved progress on mount. */
export function useProgress() {
  onMount(() => {
    const updateDay = () => {
      if (localDay() === today()) return
      setToday(localDay())
      setYesterday(localDay(-1))
      setKeepGoing(false)
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === PROGRESS_KEY || e.key === null) setProgress(parseProgress(e.key === null ? null : e.newValue))
    }
    // Read it again on every visit: another tab may have saved since. If saving failed, memory is newer.
    if (!saveFailed()) {
      try {
        setProgress(parseProgress(localStorage.getItem(PROGRESS_KEY)))
      } catch {
        setSaveFailed(true)
      }
    }
    updateDay()
    setReady(true)
    // A phone tab can stay open overnight: start the new day when it is shown again.
    document.addEventListener('visibilitychange', updateDay)
    window.addEventListener('storage', onStorage)
    onCleanup(() => {
      document.removeEventListener('visibilitychange', updateDay)
      window.removeEventListener('storage', onStorage)
    })
  })

  return { progress, ready, saveFailed, finished, index, streak, learned, finish, startFrom, keepGoing: () => setKeepGoing(true) }
}
