import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner } from '@fortawesome/free-solid-svg-icons'
import type { ReactNode } from 'react'
import { Button } from './Button'

interface NoticeProps {
  children: ReactNode
  tone?: 'success' | 'error' | 'warning' | 'info'
}

export function Notice({ children, tone = 'info' }: NoticeProps): ReactNode {
  return (
    <div className={'notice notice-' + tone} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}

export function Toast({ children, tone, onClose }: NoticeProps & { onClose: () => void }): ReactNode {
  return (
    <div className="cart-toast" onAnimationEnd={onClose}>
      <Notice tone={tone}>{children}</Notice>
    </div>
  )
}

interface StatusProps {
  state: 'loading' | 'empty' | 'error' | 'success'
  message: string
  onRetry?: () => void
}

export function Status({ state, message, onRetry }: StatusProps): ReactNode {
  if (state === 'success') return <Notice tone="success">{message}</Notice>

  return (
    <div className="ui-status" role={state === 'error' ? 'alert' : 'status'}>
      {state === 'loading' && <FontAwesomeIcon className="ui-spinner" icon={faSpinner} />}
      <p>{message}</p>
      {state === 'error' && onRetry && <Button variant="outline" onClick={onRetry}>Thử lại</Button>}
    </div>
  )
}
