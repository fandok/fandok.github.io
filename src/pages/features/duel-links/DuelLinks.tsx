import { createMemo, createSignal, For, Show } from 'solid-js'
import { Title } from '@solidjs/meta'
import { characters, type Character, type Strength } from './characters'
import styles from './DuelLinks.module.css'

const PAGE_TITLE = 'Duel Links Characters, Skills and Decks'

const STRENGTHS: Strength[] = ['Meta', 'Played', 'Recent', 'Older', 'Adapted']

const STRENGTH_HINT: Record<Strength, string> = {
  Meta: '10 or more decks posted since October',
  Played: '1 to 9 decks posted since October',
  Recent: 'Last posted earlier in 2026',
  Older: 'Last posted before 2026, so expect to update it',
  Adapted: 'The list was played with another skill, then matched to this one. Not tested',
}

const STRENGTH_CLASS: Record<Strength, string> = {
  Meta: styles.meta,
  Played: styles.played,
  Recent: styles.recent,
  Older: styles.older,
  Adapted: styles.adapted,
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const WORLDS = [...new Set(characters.map((c) => c.world))]

const byUse = [...characters].sort(
  (a, b) => b.recent - a.recent || b.posted.localeCompare(a.posted) || b.total - a.total,
)
const byName = [...characters].sort((a, b) => a.name.localeCompare(b.name))
const top = byUse.slice(0, 10)

const searchText = new Map(
  characters.map((c) => [
    c,
    [c.name, c.skill, ...c.others, c.deck, c.main, c.extra, c.second?.skill, c.second?.main, c.second?.extra]
      .join('\n')
      .toLowerCase(),
  ]),
)

const count = (cards: string) => cards.split('\n').reduce((n, line) => n + (parseInt(line) || 0), 0)

const postedDate = (posted: string) => {
  const [year, month] = posted.split('-')
  return `${MONTHS[Number(month) - 1]} ${year}`
}

function CardList(props: { title: string; cards: string; done?: boolean }) {
  return (
    <div>
      <h4>
        {props.title} {props.done === false ? '(core cards)' : `(${count(props.cards)})`}
      </h4>
      {/* One text node per deck: 157 decks as list items would make the page several times heavier. */}
      <p class={styles.cards}>{props.cards || 'None'}</p>
    </div>
  )
}

function CopyDeck(props: { title: string; main: string; extra: string }) {
  const [label, setLabel] = createSignal('Copy deck')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${props.title}\n\nMain\n${props.main}\n\nExtra\n${props.extra || 'None'}`)
      setLabel('Copied')
    } catch {
      setLabel('Copy was blocked')
    }
    setTimeout(() => setLabel('Copy deck'), 2000)
  }
  return (
    <button type="button" class={styles.button} onClick={copy} aria-live="polite">
      {label()}
    </button>
  )
}

function Ace(props: { character: Character }) {
  const c = () => props.character
  const none = () => !c().aceIn && !c().aceSkill && !c().aceOut && !c().lines
  return (
    <p>
      <Show when={c().aceIn}>
        {(cards) => (
          <>
            <strong>Summon animation in this deck:</strong> {cards().join(', ')}.{' '}
          </>
        )}
      </Show>
      <Show when={c().aceSkill}>
        {(cards) => (
          <>
            <strong>Summon animation from the skill:</strong> {cards().join(', ')}.{' '}
          </>
        )}
      </Show>
      <Show when={c().aceOut}>
        {(cards) => (
          <>
            <strong>Animation not in this deck:</strong> {cards().join(', ')}.
          </>
        )}
      </Show>
      <Show when={c().lines}>
        {(cards) => (
          <>
            <strong>Special summon lines:</strong> {cards().join(', ')}. No full animation is recorded on Yugipedia.
          </>
        )}
      </Show>
      <Show when={none()}>No summon animation is recorded on Yugipedia.</Show>
    </p>
  )
}

function CharacterRow(props: { character: Character }) {
  const c = () => props.character
  return (
    <details class={styles.row}>
      <summary>
        <span class={styles.who}>
          <h3>{c().name}</h3>
          <span class={styles.small}>{c().world}</span>
        </span>
        <span class={`${styles.badge} ${STRENGTH_CLASS[c().strength]}`}>{c().strength}</span>
        <span class={styles.skill}>
          <strong>{c().skill}</strong> <span class={styles.small}>{c().deck}</span>
          <span class={styles.effect}>{c().effect}</span>
          <span class={styles.small}>
            {c().others.length > 0 ? `Other unique skills: ${c().others.join(' · ')}` : 'No other unique skills'}
          </span>
        </span>
      </summary>
      <div class={styles.body}>
        <Show when={c().note}>
          <p>{c().note}</p>
        </Show>
        <Ace character={c()} />
        <p>
          {c().deck} list posted in {postedDate(c().posted)}
          {c().from ? `, first played with ${c().from}` : ''}. Decks with this skill: {c().recent} since October,{' '}
          {c().total} all time.
        </p>
        <div class={styles.deck}>
          <CardList title="Main Deck" cards={c().main} />
          <CardList title="Extra Deck" cards={c().extra} />
        </div>
        <div class={styles.actions}>
          <CopyDeck title={`${c().name}: ${c().skill}`} main={c().main} extra={c().extra} />
          <a
            class={styles.button}
            href={`https://www.duellinksmeta.com/skills/${encodeURIComponent(c().skill)}`}
            target="_blank"
            rel="noreferrer"
          >
            Full skill text
          </a>
        </div>
        <Show when={c().second}>
          {(b) => (
            <section class={styles.second}>
              <h4 class={styles.secondTitle}>Second build{b().skill ? `: ${b().skill}` : ''}</h4>
              <p>{b().note}</p>
              <div class={styles.deck}>
                <CardList title="Main Deck" cards={b().main} done={b().mainDone} />
                <CardList title="Extra Deck" cards={b().extra} done={b().extraDone} />
              </div>
              <div class={styles.actions}>
                <CopyDeck title={`${c().name}: ${b().skill ?? c().skill}`} main={b().main} extra={b().extra} />
              </div>
            </section>
          )}
        </Show>
      </div>
    </details>
  )
}

function DuelLinks() {
  const [search, setSearch] = createSignal('')
  const [world, setWorld] = createSignal('')
  const [strength, setStrength] = createSignal<Strength | ''>('')
  const [sort, setSort] = createSignal<'use' | 'name'>('use')

  const rows = createMemo(() => {
    const words = search().trim().toLowerCase()
    return (sort() === 'name' ? byName : byUse).filter(
      (c) =>
        (!world() || c.world === world()) &&
        (!strength() || c.strength === strength()) &&
        (!words || searchText.get(c)!.includes(words)),
    )
  })
  const filtered = () => search() !== '' || world() !== '' || strength() !== ''

  const reset = () => {
    setSearch('')
    setWorld('')
    setStrength('')
  }

  return (
    <main class={styles.page}>
      <Title>{PAGE_TITLE}</Title>
      <header class={styles.header}>
        <h1 class={styles.title}>{PAGE_TITLE}</h1>
        <p>
          All {characters.length} playable characters in Yu-Gi-Oh! Duel Links, with the skills only they have, the best one to use and
          a deck for it. Alternate styles, such as Seto Kaiba (Urban), are listed separately because their skills differ.
        </p>
      </header>

      <section class={styles.top} aria-labelledby="top-title">
        <h2 id="top-title">Most-used unique skills</h2>
        <p class={styles.small}>Decks posted on Duel Links Meta, 1 October to 31 December 2026</p>
        <ol>
          <For each={top}>
            {(c) => (
              <li>
                <span>
                  <strong>{c.name}</strong> <span class={styles.small}>{c.skill}</span>
                </span>
                <span class={styles.bar} style={{ '--share': c.recent / top[0].recent }}>
                  {c.recent}
                </span>
              </li>
            )}
          </For>
        </ol>
      </section>

      <section class={styles.controls} aria-label="Filters">
        <input
          type="search"
          class={styles.search}
          placeholder="Search character, skill or card"
          value={search()}
          onInput={(e) => setSearch(e.currentTarget.value)}
          aria-label="Search character, skill or card"
        />
        <div class={styles.selects}>
          <select value={world()} onChange={(e) => setWorld(e.currentTarget.value)} aria-label="World">
            <option value="">All worlds</option>
            <For each={WORLDS}>{(w) => <option value={w}>{w}</option>}</For>
          </select>
          <select
            value={strength()}
            onChange={(e) => setStrength(e.currentTarget.value as Strength | '')}
            aria-label="Strength"
          >
            <option value="">Any strength</option>
            <For each={STRENGTHS}>{(s) => <option value={s}>{s}</option>}</For>
          </select>
          <select value={sort()} onChange={(e) => setSort(e.currentTarget.value as 'use' | 'name')} aria-label="Sort by">
            <option value="use">Most used first</option>
            <option value="name">Name A to Z</option>
          </select>
        </div>
        <details class={styles.labels}>
          <summary>What the labels mean</summary>
          <dl>
            <For each={STRENGTHS}>
              {(s) => (
                <div>
                  <dt>
                    <span class={`${styles.badge} ${STRENGTH_CLASS[s]}`}>{s}</span>
                  </dt>
                  <dd>{STRENGTH_HINT[s]}</dd>
                </div>
              )}
            </For>
          </dl>
        </details>
        <p class={styles.summary}>
          <span role="status">
            Showing {rows().length} of {characters.length}. Open a character for the deck.
          </span>
          <Show when={filtered()}>
            <button type="button" class={styles.reset} onClick={reset}>
              Clear filters
            </button>
          </Show>
        </p>
      </section>

      <Show when={rows().length > 0} fallback={<p class={styles.empty}>No characters match these filters.</p>}>
        <div class={styles.list}>
          <For each={rows()}>{(c) => <CharacterRow character={c} />}</For>
        </div>
      </Show>

      <section class={styles.about}>
        <h2>Before you build</h2>
        <p>
          Decks were checked against the Forbidden and Limited list that starts on 8 January 2027. Some skills add cards to your deck
          when the duel starts, and those cards aren’t in the lists.
        </p>
        <p>
          Skills, usage and most decks come from <a href="https://www.duellinksmeta.com/">Duel Links Meta</a>, collected on 31 December
          2026. Second builds come from a separate set of notes, checked against the same card list. Summon animations come from the character pages on{' '}
          <a href="https://yugipedia.com/wiki/Signature_card">Yugipedia</a>, which may miss some. This is an unofficial fan guide; Yu-Gi-Oh! Duel
          Links is by Konami.
        </p>
      </section>
    </main>
  )
}

export default DuelLinks
