import { Select as KSelect } from '@kobalte/core/select'
import { createMemo } from 'solid-js'
import Chevron from './Chevron'
import styles from './ui.module.css'

export type Option = { value: string; label: string; disabled?: boolean }

/**
 * Kobalte Select with the site's look. `value` is an option's `value` ('' is a normal option value);
 * the accessible name comes from `label`, which is visually hidden.
 */
export default function Select(props: {
  label: string
  options: Option[]
  value: string
  onChange: (value: string) => void
  class?: string
}) {
  // Kobalte treats an empty key as "nothing selected", and '' is a real value here ("All …"), so
  // give every option a non-empty key.
  const items = createMemo(() => props.options.map((o) => ({ ...o, key: `opt:${o.value}` })))
  const selected = () => items().find((o) => o.value === props.value) ?? null

  return (
    <KSelect<Option & { key: string }>
      class={props.class}
      options={items()}
      optionValue="key"
      optionTextValue="label"
      optionDisabled="disabled"
      value={selected()}
      // Kobalte reports null when the selected item is chosen again: keep the current value then.
      onChange={(o) => o && props.onChange(o.value)}
      sameWidth
      gutter={6}
      itemComponent={(p) => (
        <KSelect.Item item={p.item} class={styles.item}>
          <KSelect.ItemLabel>{p.item.rawValue.label}</KSelect.ItemLabel>
          <KSelect.ItemIndicator class={styles.indicator}>✓</KSelect.ItemIndicator>
        </KSelect.Item>
      )}
    >
      <KSelect.Label class={styles.srOnly}>{props.label}</KSelect.Label>
      <KSelect.HiddenSelect />
      <KSelect.Trigger class={styles.field}>
        <KSelect.Value<Option> class={styles.value}>{(s) => s.selectedOption()?.label}</KSelect.Value>
        <KSelect.Icon class={styles.icon}>
          <Chevron />
        </KSelect.Icon>
      </KSelect.Trigger>
      <KSelect.Portal>
        <KSelect.Content class={styles.content}>
          <KSelect.Listbox class={styles.listbox} />
        </KSelect.Content>
      </KSelect.Portal>
    </KSelect>
  )
}
