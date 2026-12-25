import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXmark } from '@fortawesome/free-solid-svg-icons'
import { useLayoutEffect, useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { Button } from './Button'

interface CardProps {
  children: ReactNode
  variant?: 'default' | 'offer' | 'member'
}

export function Card({ children, variant = 'default' }: CardProps): ReactNode {
  return <article className={variant === 'default' ? 'card' : 'card ' + variant}>{children}</article>
}

interface BadgeProps {
  children: ReactNode
  tone?: 'neutral' | 'success' | 'warning' | 'error' | 'gold'
}

export function Badge({ children, tone = 'neutral' }: BadgeProps): ReactNode {
  return <span className={'badge badge-' + tone}>{children}</span>
}

interface ModalProps {
  title: string
  className?: string
  children: ReactNode
  onClose: () => void
}

export function Modal({ title, children, onClose, className = '' }: ModalProps): ReactNode {
  const dialog = useRef<HTMLDialogElement>(null)

  useLayoutEffect((): (() => void) => {
    const trigger = document.querySelector<HTMLElement>(':focus')
    dialog.current?.focus()
    return (): void => trigger?.focus()
  }, [])

  function handleKey(event: KeyboardEvent<HTMLDialogElement>): void {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    }
    if (event.key !== 'Tab') return

    const controls = event.currentTarget.querySelectorAll<HTMLElement>(
      'button:enabled, input:enabled, select:enabled, textarea:enabled, a[href]'
    )
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (event.shiftKey && (event.target === first || event.target === event.currentTarget)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div className="dialog-overlay">
      <dialog open className={'modal ui-dialog ' + className} ref={dialog} aria-label={title} aria-modal="true" onKeyDown={handleKey}>
        <header>
          <h2>{title}</h2>
          <Button variant={className ? 'light-outline' : 'dark-outline'} label="Đóng" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></Button>
        </header>
        {children}
      </dialog>
    </div>
  )
}
