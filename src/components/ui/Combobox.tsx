import { Combobox as KCombobox } from '@kobalte/core/combobox'
import { Show } from 'solid-js'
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
  class?: string
}) {
  return (
    <KCombobox<string>
      class={props.class}
      options={props.options}
      value={props.value}
      onChange={props.onChange}
      placeholder={props.placeholder}
      defaultFilter="contains"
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
        <KCombobox.Input class={styles.input} />
        <Show when={props.value}>
          <button
            type="button"
            class={styles.iconButton}
            aria-label={`Clear ${props.label.toLowerCase()}`}
            onClick={() => props.onChange(null)}
          >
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
          <KCombobox.Listbox class={styles.listbox} />
        </KCombobox.Content>
      </KCombobox.Portal>
    </KCombobox>
  )
}
