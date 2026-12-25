import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner } from '@fortawesome/free-solid-svg-icons'
import type { ReactNode } from 'react'

interface ButtonProps {
  children: ReactNode
  variant?: 'primary' | 'outline' | 'black' | 'dark-outline' | 'inverted' | 'light-outline' | 'consent' | 'floating' | 'feedback'
  type?: 'button' | 'submit'
  disabled?: boolean
  loading?: boolean
  label?: string
  pressed?: boolean
  expanded?: boolean
  onClick?: () => void
}

export function Button({
  children, variant = 'primary', type = 'button', disabled, loading, label, pressed, expanded, onClick,
}: ButtonProps): ReactNode {
  return (
    <button
      className={variant === 'primary' ? 'btn' : 'btn btn-' + variant}
      type={type}
      disabled={disabled || loading}
      aria-label={label}
      aria-pressed={pressed}
      aria-expanded={expanded}
      aria-busy={loading}
      onClick={onClick}
    >
      {loading && <FontAwesomeIcon className="ui-spinner" icon={faSpinner} />}
      {children}
    </button>
  )
}
