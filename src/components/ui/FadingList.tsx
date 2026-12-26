import { useState } from 'react'
import type { ReactNode } from 'react'
import { Status } from './Feedback'

interface ListPage<T> {
  version: number
  data: T
}

interface Display<T> {
  current: ListPage<T> | null
  outgoing: ListPage<T> | null
}

interface Props<T> {
  data: T | null
  error: boolean
  loadingMessage: string
  children: (data: T) => ReactNode
}

export function FadingList<T>({ data, error, loadingMessage, children }: Props<T>): ReactNode {
  const [display, setDisplay] = useState<Display<T>>({ current: null, outgoing: null })
  const { current, outgoing } = display

  // Giữ trang cũ trong lúc tải và chỉ chuyển cảnh khi nhận được kết quả mới.
  if (data && data !== current?.data) {
    const animate = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    const version = (current?.version ?? 0) + 1
    setDisplay({ current: { version, data }, outgoing: animate ? current : null })
  } else if (error && current) {
    setDisplay({ current: null, outgoing: null })
  }

  if (error) return null
  if (!current) return <Status state="loading" message={loadingMessage} />
  return (
    <div className="fading-list" aria-busy={!data}>
      {outgoing && (
        <div className="list-outgoing" key={outgoing.version} inert aria-hidden="true"
          onAnimationEnd={(): void => setDisplay({ current, outgoing: null })}>
          {children(outgoing.data)}
        </div>
      )}
      <div className="list-current" key={current.version} inert={!data}>
        {children(current.data)}
      </div>
    </div>
  )
}
