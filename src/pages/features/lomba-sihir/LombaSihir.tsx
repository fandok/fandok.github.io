import { createSignal, For, Match, onCleanup, onMount, Show, Switch, type JSX } from 'solid-js'
import { Button } from '@kobalte/core/button'
import { Collapsible } from '@kobalte/core/collapsible'
import { TextField } from '@kobalte/core/text-field'
import { ToggleButton } from '@kobalte/core/toggle-button'
import ui from '~/components/ui/styles'
import styles from './LombaSihir.module.css'

type Album = 'OJ3P' | 'SDdUD'
type Chance = 'seen' | 'possible' | 'wildcard'
type Song = { id: string; title: string; album: Album; chance: Chance; note?: string }

const ALBUMS: Record<Album, string> = {
  OJ3P: 'Obrolan Jam 3 Pagi (2025)',
  SDdUD: 'Selamat Datang di Ujung Dunia (2021)',
}

const CHANCE_LABEL: Record<Chance, string> = {
  seen: 'Played in 2025 shows',
  possible: 'Possible',
  wildcard: 'Wildcard',
}

// Last checked: Nov 2026.
// The order follows the band's late-2025 shows (CRSL Land Festival, Synchronize Festival).
// Those setlists are crowd-sourced on setlist.fm, so treat this list as a guess.
const LIKELY: Song[] = [
  { id: 'misteri', title: 'Misteri', album: 'OJ3P', chance: 'seen', note: 'Opened Synchronize 2025' },
  { id: 'menit-tambahan', title: 'Menit Tambahan', album: 'OJ3P', chance: 'seen' },
  { id: 'hati-dan-paru-paru', title: 'Hati dan Paru-Paru', album: 'SDdUD', chance: 'seen', note: 'Frequent opener' },
  { id: 'satu-jam-terpanjang', title: 'Satu Jam Terpanjang', album: 'OJ3P', chance: 'seen' },
  { id: 'tak-ada-waktu-tepat', title: 'Tak Ada Waktu Tepat Untuk Berita Buruk', album: 'OJ3P', chance: 'possible' },
  { id: 'uangku', title: 'Uangku2x, Uangmu1x', album: 'OJ3P', chance: 'seen', note: 'Debuted live at CRSL 2025' },
  { id: 'nirrrlaba', title: 'Nirrrlaba', album: 'SDdUD', chance: 'seen' },
  { id: 'sofa', title: 'Sofa', album: 'OJ3P', chance: 'seen' },
  { id: 'andai-saja', title: 'Andai Saja', album: 'OJ3P', chance: 'seen', note: 'Focus track of the new album' },
  { id: 'omamama', title: 'Omamama', album: 'OJ3P', chance: 'seen', note: 'Debuted live at CRSL 2025' },
  { id: 'apa-ada-asmara', title: 'Apa Ada Asmara', album: 'SDdUD', chance: 'possible' },
  { id: 'bisa-bisanya', title: 'Bisa-bisanya', album: 'OJ3P', chance: 'possible' },
  { id: 'dalam-hidupku', title: '...Dalam Hidupku', album: 'OJ3P', chance: 'possible' },
  { id: 'ribuan-memori', title: 'Ribuan Memori', album: 'OJ3P', chance: 'possible' },
  { id: 'selamanya', title: 'Selamanya', album: 'OJ3P', chance: 'seen' },
  { id: 'semua-orang', title: 'Semua Orang Pernah Sakit Hati', album: 'SDdUD', chance: 'seen', note: 'Usually near the end' },
  { id: 'lomba-sihir', title: 'Lomba Sihir!', album: 'OJ3P', chance: 'seen', note: 'Closed Synchronize 2025' },
]

const WILDCARDS: Song[] = [
  { id: 'mungkin-takut-perubahan', title: 'Mungkin Takut Perubahan', album: 'SDdUD', chance: 'wildcard' },
  { id: 'selamat-datang', title: 'Selamat Datang', album: 'SDdUD', chance: 'wildcard' },
  { id: 'cameo', title: 'Cameo', album: 'SDdUD', chance: 'wildcard' },
  { id: 'jalan-tikus', title: 'Jalan Tikus', album: 'SDdUD', chance: 'wildcard' },
  { id: 'polusi-cahaya', title: 'Polusi Cahaya', album: 'SDdUD', chance: 'wildcard' },
  { id: 'ya-mau-gimana', title: 'Ya Mau Gimana', album: 'SDdUD', chance: 'wildcard' },
  { id: 'seragam-ketat', title: 'Seragam Ketat', album: 'SDdUD', chance: 'wildcard' },
  { id: 'tidak-ada-salju', title: 'Tidak Ada Salju Di Sini Pt. 6', album: 'SDdUD', chance: 'wildcard' },
]

const KEY_LYRICS = 'lomba-sihir:lyrics'
const KEY_PLAYED = 'lomba-sihir:played'
const KEY_SIZE = 'lomba-sihir:size'
const SIZES = [16, 19, 23, 28]

function loadRaw(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : undefined
  } catch {
    return undefined
  }
}

// Stored values are re-validated: a bad value must never white-screen the page at the venue.
function loadLyrics(): Record<string, string> {
  const v = loadRaw(KEY_LYRICS)
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {}
  return Object.fromEntries(Object.entries(v).filter(([, t]) => typeof t === 'string'))
}

function loadPlayed(): string[] {
  const v = loadRaw(KEY_PLAYED)
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
}

function loadSize(): number {
  const v = loadRaw(KEY_SIZE)
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < SIZES.length ? v : 1
}

/** Returns false when the browser refused to store (private mode, full quota). */
function save(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

function createOnline() {
  // The prerendered page assumes online; the real value is read once the page runs in the browser.
  const [online, setOnline] = createSignal(true)
  onMount(() => {
    const update = () => setOnline(navigator.onLine)
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    onCleanup(() => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    })
  })
  return online
}

function createOfflineReady() {
  const [ready, setReady] = createSignal(false)
  onMount(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    let alive = true
    onCleanup(() => { alive = false })
    const markReady = () => { if (alive) setReady(true) }
    // Ask the browser not to evict the cache and saved lyrics before the show.
    navigator.storage?.persist?.().catch(() => {})
    // Readiness comes from the registration itself, not navigator.serviceWorker.ready:
    // when the user arrives from the home page, this document started outside the worker's scope.
    navigator.serviceWorker
      .register('/lomba-sihir-sw.js', { scope: '/lomba-sihir' })
      .then((reg) => {
        if (reg.active) return markReady()
        const sw = reg.installing ?? reg.waiting
        sw?.addEventListener('statechange', () => {
          if (sw.state === 'activated') markReady()
        })
      })
      .catch(() => {})
  })
  return ready
}

function lyricsSearchUrl(title: string) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`Lomba Sihir ${title} lirik`)}`
}

type CardProps = {
  song: Song
  index: number
  open: boolean
  played: boolean
  lyrics: string
  online: boolean
  onToggle: () => void
  onPlayed: () => void
  onSaveLyrics: (text: string) => void
}

function SongCard(props: CardProps) {
  const [editing, setEditing] = createSignal(false)
  const [draft, setDraft] = createSignal('')

  const startEdit = () => {
    setDraft(props.lyrics)
    setEditing(true)
  }

  return (
    <Collapsible
      as="li"
      class={`${styles.card} ${props.played ? styles.played : ''}`}
      open={props.open}
      onOpenChange={() => props.onToggle()}
    >
      <div class={styles.cardHead}>
        <ToggleButton
          class={styles.check}
          pressed={props.played}
          onChange={() => props.onPlayed()}
          aria-label={props.played ? `Unmark ${props.song.title} as played` : `Mark ${props.song.title} as played`}
        >
          {props.played ? '✓' : props.index}
        </ToggleButton>
        <Collapsible.Trigger class={styles.titleBtn}>
          <span class={styles.title}>{props.song.title}</span>
          <span class={styles.meta}>
            <span class={`${styles.badge} ${styles[props.song.chance]}`}>{CHANCE_LABEL[props.song.chance]}</span>
            <Show when={props.lyrics}>
              <span class={styles.hasLyrics}>♪ lyrics saved</span>
            </Show>
          </span>
          <Show when={props.song.note}>
            <span class={styles.note}>{props.song.note}</span>
          </Show>
        </Collapsible.Trigger>
        <span class={styles.chevron} aria-hidden="true">{props.open ? '−' : '+'}</span>
      </div>

      <Collapsible.Content class={styles.body}>
        <p class={styles.album}>{ALBUMS[props.song.album]}</p>

        <Switch>
          <Match when={editing()}>
            <TextField value={draft()} onChange={setDraft}>
              <TextField.Label class={ui.srOnly}>Lyrics for {props.song.title}</TextField.Label>
              <TextField.TextArea
                class={styles.textarea}
                placeholder="Paste the lyrics here. They are saved on this phone and work offline."
                rows={12}
                ref={(el) => queueMicrotask(() => el.focus())}
              />
            </TextField>
            <div class={styles.actions}>
              <Button
                class={styles.primary}
                onClick={() => { props.onSaveLyrics(draft().trim()); setEditing(false) }}
              >
                Save
              </Button>
              <Button class={styles.ghost} onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </Match>
          <Match when={props.lyrics}>
            <div class={styles.lyrics}>{props.lyrics}</div>
            <div class={styles.actions}>
              <Button class={styles.ghost} onClick={startEdit}>Edit lyrics</Button>
            </div>
          </Match>
          <Match when={true}>
            <div class={styles.empty}>
              <p>No lyrics saved yet. Find them online, copy them, and paste them here. After that they work without internet.</p>
              <div class={styles.actions}>
                <Show
                  when={props.online}
                  fallback={<span class={styles.offlineHint}>Offline: you can't search for lyrics right now</span>}
                >
                  <a class={styles.ghost} href={lyricsSearchUrl(props.song.title)} target="_blank" rel="noreferrer">
                    Find lyrics ↗
                  </a>
                </Show>
                <Button class={styles.primary} onClick={startEdit}>Paste lyrics</Button>
              </div>
            </div>
          </Match>
        </Switch>
      </Collapsible.Content>
    </Collapsible>
  )
}

const ALL_IDS = [...LIKELY, ...WILDCARDS].map((s) => s.id)

function LombaSihir() {
  const online = createOnline()
  const offlineReady = createOfflineReady()
  const [lyrics, setLyrics] = createSignal<Record<string, string>>({})
  const [played, setPlayed] = createSignal<string[]>([])
  const [sizeIdx, setSizeIdx] = createSignal(1)
  const [openId, setOpenId] = createSignal<string | null>(null)
  const [storageFailed, setStorageFailed] = createSignal(false)

  // The page is prerendered without saved data; load it once it runs on the phone.
  onMount(() => {
    setLyrics(loadLyrics())
    setPlayed(loadPlayed())
    setSizeIdx(loadSize())
  })

  // Each write starts from what is stored now, so another open tab's changes are not overwritten.
  // If storage is failing, fall back to this tab's state so earlier edits don't vanish on screen.
  const saveLyrics = (id: string, text: string) => {
    const next = storageFailed() ? { ...lyrics() } : loadLyrics()
    if (text) next[id] = text
    else delete next[id]
    setLyrics(next)
    setStorageFailed(!save(KEY_LYRICS, next))
  }

  const togglePlayed = (id: string) => {
    const current = storageFailed() ? played() : loadPlayed()
    const next = current.includes(id) ? current.filter((p) => p !== id) : [...current, id]
    setPlayed(next)
    setStorageFailed(!save(KEY_PLAYED, next))
  }

  const resetPlayed = () => {
    if (!window.confirm('Clear all "played" marks?')) return
    setPlayed([])
    setStorageFailed(!save(KEY_PLAYED, []))
  }

  const changeSize = (delta: number) => {
    const next = Math.min(SIZES.length - 1, Math.max(0, sizeIdx() + delta))
    setSizeIdx(next)
    save(KEY_SIZE, next)
  }

  const playedCount = () => played().filter((id) => ALL_IDS.includes(id)).length
  const savedCount = () => Object.keys(lyrics()).filter((id) => ALL_IDS.includes(id)).length

  const renderList = (songs: Song[], offset: number) => (
    <ol class={styles.list}>
      <For each={songs}>
        {(s, i) => (
          <SongCard
            song={s}
            index={offset + i() + 1}
            open={openId() === s.id}
            played={played().includes(s.id)}
            lyrics={lyrics()[s.id] ?? ''}
            online={online()}
            onToggle={() => setOpenId(openId() === s.id ? null : s.id)}
            onPlayed={() => togglePlayed(s.id)}
            onSaveLyrics={(t) => saveLyrics(s.id, t)}
          />
        )}
      </For>
    </ol>
  )

  return (
    <main class={styles.page} style={{ '--lyric-size': `${SIZES[sizeIdx()]}px` } as JSX.CSSProperties}>
      <div class={styles.topbar}>
        <span class={`${styles.status} ${online() ? styles.on : styles.off}`}>
          {online() ? 'Online' : 'Offline'}
          <Show when={offlineReady()}> · saved for offline</Show>
        </span>
      </div>

      <header class={styles.hero}>
        <p class={styles.kicker}>Concert companion</p>
        <h1 class={styles.h1}>Lomba Sihir</h1>
        <p class={styles.sub}>
          A guess at the setlist, based on the band's late-2025 <em>Obrolan Jam 3 Pagi</em> shows.
          The real order will be different.
        </p>
      </header>

      <section class={styles.tips}>
        <strong>Before you go:</strong> open this page once while you have internet, then paste lyrics for the songs you
        want. Everything is saved on this phone, so it works with bad or no signal at the venue. Tip: add it to your
        home screen so the browser keeps it.
      </section>

      <Show when={storageFailed()}>
        <p class={styles.warn} role="alert">
          This browser would not save to the phone (private mode or full storage?). Your changes will be lost on
          reload. Try a normal browser tab.
        </p>
      </Show>

      <div class={styles.toolbar}>
        <span class={styles.progress}>
          {playedCount()} played · {savedCount()} with lyrics
        </span>
        <div class={styles.tools}>
          <Button class={styles.tool} onClick={() => changeSize(-1)} disabled={sizeIdx() === 0} aria-label="Smaller lyrics">A−</Button>
          <Button class={styles.tool} onClick={() => changeSize(1)} disabled={sizeIdx() === SIZES.length - 1} aria-label="Bigger lyrics">A+</Button>
          <Show when={playedCount() > 0}>
            <Button class={styles.tool} onClick={resetPlayed}>Reset</Button>
          </Show>
        </div>
      </div>

      <h2 class={styles.section}>Likely setlist</h2>
      <p class={styles.hint}>Tap a number to mark the song as played. Tap the title to see its lyrics.</p>
      {renderList(LIKELY, 0)}

      <h2 class={styles.section}>Wildcards</h2>
      <p class={styles.hint}>Older songs that could come back.</p>
      {renderList(WILDCARDS, LIKELY.length)}

      <footer class={styles.footer}>
        Setlist based on 2025 shows listed on setlist.fm (crowd-sourced). Lyrics are not included here because of
        copyright. Paste your own and they stay on this device.
      </footer>
    </main>
  )
}

export default LombaSihir
