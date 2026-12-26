import axios from 'axios'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { ENDPOINTS } from './endpoints'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export async function getData<T>(path: string, signal: AbortSignal): Promise<T> {
  const { data } = await apiClient.get<{ success: boolean; data: T }>(path, { signal })
  if (!data.success || data.data == null) throw new Error('Không thể tải dữ liệu')
  return data.data
}

interface SessionRequest extends InternalAxiosRequestConfig {
  retried?: boolean
  sessionId?: number
}

export function configureBearerSession(
  getSession: () => { id: number; accessToken: string } | null,
  refresh: () => Promise<void>,
  expire: () => void,
): void {
  const authPaths: string[] = Object.values(ENDPOINTS.AUTH)
  apiClient.interceptors.request.use((config: SessionRequest): SessionRequest => {
    const session = getSession()
    if (!session || !config.url?.startsWith('/api/v1/') || authPaths.includes(config.url)) return config
    if (config.retried && config.sessionId !== session.id) throw new Error('Phiên đăng nhập đã thay đổi')
    config.sessionId = session.id
    config.headers.set('Authorization', 'Bearer ' + session.accessToken)
    return config
  })

  apiClient.interceptors.response.use(undefined, async (error: unknown): Promise<AxiosResponse> => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error
    const config: SessionRequest | undefined = error.config
    const session = getSession()
    if (!config || !config.url?.startsWith('/api/v1/') || authPaths.includes(config.url)) throw error
    if (!session) {
      if (config.sessionId === undefined) expire()
      throw error
    }
    if (config.sessionId !== session.id) throw error
    if (config.retried) {
      expire()
      throw error
    }

    config.retried = true
    if (config.headers.get('Authorization') === 'Bearer ' + session.accessToken) {
      await refresh()
    }
    return apiClient.request(config)
  })
}
