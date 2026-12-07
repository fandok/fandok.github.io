import { Combobox as KCombobox } from '@kobalte/core/combobox'
import { createSignal, Show } from 'solid-js'
import Chevron from './Chevron'
import styles from './ui.module.css'

/**
 * Kobalte Combobox with the site's look: type to filter a list of strings. `value` is the chosen
 * option, or null for none (the placeholder shows then, e.g. "All teams"); the clear button resets it.
 */
export default function Combobox(props: {
  label: string
  placeholder: string
  options: string[]
  value: string | null
  onChange: (value: string | null) => void
  /** Shown in the open list when nothing matches the typed text. */
  emptyText: string
  class?: string
}) {
  let input: HTMLInputElement | undefined
  const [typed, setTyped] = createSignal('')
  const contains = (option: string, text: string) => option.toLowerCase().includes(text.trim().toLowerCase())
  // The input shows the chosen option's text. Until the user types something else, list every
  // option, so picking another one doesn't mean deleting the text first.
  const filter = (option: string, text: string) => text === props.value || contains(option, text)
  const noMatch = () => typed() !== '' && typed() !== props.value && !props.options.some((o) => contains(o, typed()))

  const clear = (e: MouseEvent) => {
    props.onChange(null)
    // The clear button disappears with the value: keep keyboard focus in the field. Only for the
    // keyboard (detail 0): after a tap, focusing the input would pop up a phone's keyboard.
    if (e.detail === 0) input?.focus()
  }

  return (
    <KCombobox<string>
      class={props.class}
      options={props.options}
      value={props.value}
      onChange={props.onChange}
      onInputChange={setTyped}
      placeholder={props.placeholder}
      defaultFilter={filter}
      allowsEmptyCollection
      triggerMode="focus"
      sameWidth
      gutter={6}
      itemComponent={(p) => (
        <KCombobox.Item item={p.item} class={styles.item}>
          <KCombobox.ItemLabel>{p.item.rawValue}</KCombobox.ItemLabel>
          <KCombobox.ItemIndicator class={styles.indicator}>✓</KCombobox.ItemIndicator>
        </KCombobox.Item>
      )}
    >
      <KCombobox.Label class={styles.srOnly}>{props.label}</KCombobox.Label>
      <KCombobox.HiddenSelect />
      <KCombobox.Control class={styles.field}>
        <KCombobox.Input class={styles.input} ref={input} />
        <Show when={props.value}>
          <button type="button" class={styles.iconButton} aria-label={`Clear ${props.label.toLowerCase()}`} onClick={clear}>
            ×
          </button>
        </Show>
        <KCombobox.Trigger class={styles.iconButton} aria-label={`Show all ${props.label.toLowerCase()} options`}>
          <KCombobox.Icon class={styles.icon}>
            <Chevron />
          </KCombobox.Icon>
        </KCombobox.Trigger>
      </KCombobox.Control>
      <KCombobox.Portal>
        <KCombobox.Content class={styles.content}>
          <Show when={noMatch()}>
            <p class={styles.empty} role="status">
              {props.emptyText}
            </p>
          </Show>
          <KCombobox.Listbox class={styles.listbox} />
        </KCombobox.Content>
      </KCombobox.Portal>
    </KCombobox>
  )
}
