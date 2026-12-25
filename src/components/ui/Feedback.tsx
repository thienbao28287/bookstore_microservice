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

interface StatusProps {
  state: 'loading' | 'empty' | 'error' | 'success'
  message: string
  onRetry?: () => void
}

export function Status({ state, message, onRetry }: StatusProps): ReactNode {
  if (state === 'success') return <Notice tone="success">{message}</Notice>

  return (
    <div className="ui-status" role={state === 'error' ? 'alert' : 'status'}>
      {state === 'loading' && <span className="ui-spinner" aria-hidden="true" />}
      <p>{message}</p>
      {state === 'error' && onRetry && <Button variant="outline" onClick={onRetry}>Try again</Button>}
    </div>
  )
}
