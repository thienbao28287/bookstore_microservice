import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronDown, faCheck } from '@fortawesome/free-solid-svg-icons'
import { faEye, faEyeSlash } from '@fortawesome/free-regular-svg-icons'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Input as InputPrimitive } from '@base-ui/react/input'
import { Select as SelectPrimitive } from '@base-ui/react/select'

interface FieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  disabled?: boolean
  required?: boolean
}

interface InputProps extends FieldProps {
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'number'
  placeholder?: string
  autoComplete?: string
  inputMode?: 'numeric'
}

// Adapted from https://ui.shadcn.com/docs/components/base/input
export function Input({
  id, label, value, onChange, type = 'text', error, disabled, required, placeholder, autoComplete, inputMode,
}: InputProps): ReactNode {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'

  return (
    <div className={isPassword ? 'field field-password' : 'field'}>
      <InputPrimitive
        data-slot="input"
        id={id}
        className="field-control"
        type={isPassword && visible ? 'text' : type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder ?? ' '}
        value={value}
        onValueChange={onChange}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + '-error' : undefined}
        disabled={disabled}
        required={required}
      />
      <label className={placeholder ? 'sr-only' : 'field-label'} htmlFor={id}>{label}</label>
      {isPassword && (
        <button
          type="button"
          className="password-toggle"
          aria-controls={id}
          aria-label={visible ? 'Ẩn ' + label.toLowerCase() : 'Hiện ' + label.toLowerCase()}
          disabled={disabled}
          onClick={(): void => setVisible(!visible)}
        >
          <FontAwesomeIcon icon={visible ? faEyeSlash : faEye} />
        </button>
      )}
      {error && <p id={id + '-error'} className="field-error" role="alert">{error}</p>}
    </div>
  )
}

export interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends FieldProps {
  options: SelectOption[]
}

// Adapted from https://ui.shadcn.com/docs/components/base/select
export function Select({
  id, label, value, onChange, options, error, disabled, required,
}: SelectProps): ReactNode {
  return (
    <div>
      <SelectPrimitive.Root
        items={options}
        value={value}
        onValueChange={(next: string | null): void => {
          if (next !== null) onChange(next)
        }}
        disabled={disabled}
        required={required}
      >
        <SelectPrimitive.Trigger
          id={id}
          data-slot="select-trigger"
          className="option-row select-trigger"
          aria-labelledby={id + '-label ' + id + '-value'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id + '-error' : undefined}
        >
          <span className="select-text">
            <span id={id + '-label'} className="select-label">{label}</span>
            <SelectPrimitive.Value id={id + '-value'} data-slot="select-value" />
          </span>
          <SelectPrimitive.Icon aria-hidden="true">
            <FontAwesomeIcon className="select-icon" icon={faChevronDown} />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Positioner
            className="select-positioner"
            align="start"
            sideOffset={6}
            alignItemWithTrigger={false}
          >
            <SelectPrimitive.Popup className="select-popup" data-slot="select-content">
              <SelectPrimitive.List>
                {options.map((option: SelectOption): ReactNode => (
                  <SelectPrimitive.Item key={option.value} value={option.value} className="select-item" data-slot="select-item">
                    <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator aria-hidden="true"><FontAwesomeIcon icon={faCheck} /></SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.List>
            </SelectPrimitive.Popup>
          </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
      {error && <p id={id + '-error'} className="field-error" role="alert">{error}</p>}
    </div>
  )
}
