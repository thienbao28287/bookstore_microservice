import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck, faChevronDown } from '@fortawesome/free-solid-svg-icons'
import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox'
import type { ReactNode } from 'react'
import type { SelectOption } from './Fields'

// Adapted from https://ui.shadcn.com/docs/components/base/combobox
interface ComboboxProps {
  id: string
  label: string
  options: SelectOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  emptyMessage?: string
}

export function Combobox({
  id, label, options, value, onChange, placeholder, emptyMessage = 'No matches found.',
}: ComboboxProps): ReactNode {
  const selected = value ? options.find((option: SelectOption): boolean => option.value === value) : null

  return (
    <ComboboxPrimitive.Root
      items={options}
      value={selected ?? null}
      itemToStringLabel={(option: SelectOption): string => option.label}
      isItemEqualToValue={(item: SelectOption, current: SelectOption): boolean => item.value === current.value}
      onValueChange={(option: SelectOption | null): void => onChange(option?.value ?? '')}
      autoHighlight
    >
      <div className="option-row combobox-field">
        <label htmlFor={id}>{label}</label>
        <ComboboxPrimitive.InputGroup className="combobox-input-group">
          <ComboboxPrimitive.Input id={id} placeholder={placeholder} data-slot="combobox-input" />
          <ComboboxPrimitive.Trigger aria-label={'Toggle ' + label} className="combobox-trigger">
            <FontAwesomeIcon icon={faChevronDown} />
          </ComboboxPrimitive.Trigger>
        </ComboboxPrimitive.InputGroup>
      </div>
      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner sideOffset={6} className="combobox-positioner">
          <ComboboxPrimitive.Popup data-slot="combobox-content" className="combobox-popup">
            <ComboboxPrimitive.Empty className="combobox-empty">{emptyMessage}</ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List data-slot="combobox-list" className="combobox-list">
              {(option: SelectOption): ReactNode => (
                <ComboboxPrimitive.Item key={option.value} value={option} data-slot="combobox-item" className="combobox-item">
                  {option.label}
                  <ComboboxPrimitive.ItemIndicator aria-hidden="true"><FontAwesomeIcon icon={faCheck} /></ComboboxPrimitive.ItemIndicator>
                </ComboboxPrimitive.Item>
              )}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  )
}
