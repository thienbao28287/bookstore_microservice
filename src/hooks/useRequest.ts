import { useEffect, useState } from 'react'
import axios from 'axios'

interface Result<T> {
  data: T | null
  previous: T | null
  error: boolean
  missing: boolean
  retry: () => void
}

export function useRequest<T>(load: (signal: AbortSignal) => Promise<T>): Result<T> {
  const [result, setResult] = useState<{
    load: typeof load
    attempt: number
    data: T | null
    error: boolean
    missing: boolean
  } | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect((): (() => void) => {
    const controller = new AbortController()
    load(controller.signal).then((result: T): void => {
      if (!controller.signal.aborted) {
        setResult({ load, attempt, data: result, error: false, missing: false })
      }
    }).catch((cause: unknown): void => {
      if (controller.signal.aborted) return
      const missing = axios.isAxiosError(cause) && cause.response?.status === 404
      setResult({ load, attempt, data: null, error: true, missing })
    })
    return (): void => controller.abort()
  }, [load, attempt])

  const current = result?.load === load && result.attempt === attempt ? result : null
  return {
    data: current?.data ?? null,
    previous: current ? null : result?.data ?? null,
    error: current?.error ?? false,
    missing: current?.missing ?? false,
    retry: (): void => setAttempt(attempt + 1),
  }
}
