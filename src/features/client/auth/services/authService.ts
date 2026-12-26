import axios from 'axios'
import { store } from '../../../../app/store'
import { apiClient, configureBearerSession } from '../../../../services/apiClient'
import { ENDPOINTS } from '../../../../services/endpoints'
import { expireSession, setUser } from '../slices/authSlice'
import type { UserInfo } from '../slices/authSlice'
import type { LoginValues, RegisterValues } from '../schemas/authSchema'

interface ApiResponse<T> {
  success: boolean
  data: T
}

interface AuthResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: UserInfo
}

interface Session {
  id: number
  accessToken: string
  refreshToken: string
  refreshing?: Promise<void>
}

let session: Session | null = null
let nextSessionId = 0

function readSession(response: ApiResponse<AuthResponse>): AuthResponse {
  const { data } = response
  if (!response.success || !data?.accessToken || !data.refreshToken || !data.user?.email) {
    throw new Error('Phản hồi xác thực không hợp lệ')
  }
  return data
}

export async function registerAccount(values: RegisterValues): Promise<void> {
  const response = await apiClient.post<ApiResponse<UserInfo>>(ENDPOINTS.AUTH.REGISTER, values)
  if (!response.data.success || !response.data.data?.email) {
    throw new Error('Phản hồi đăng ký không hợp lệ')
  }
}

export async function login(values: LoginValues): Promise<void> {
  const response = await apiClient.post<ApiResponse<AuthResponse>>(ENDPOINTS.AUTH.LOGIN, values)
  const { accessToken, refreshToken, user } = readSession(response.data)
  session = { id: ++nextSessionId, accessToken, refreshToken }
  store.dispatch(setUser(user))
}

export async function requestPasswordReset(email: string): Promise<void> {
  const { data } = await apiClient.post<ApiResponse<void>>(ENDPOINTS.AUTH.FORGOT_PASSWORD, { email })
  if (!data.success) throw new Error('Không thể yêu cầu mã OTP')
}

export async function resetPassword(email: string, otp: string, newPassword: string): Promise<void> {
  const { data } = await apiClient.post<ApiResponse<void>>(ENDPOINTS.AUTH.RESET_PASSWORD, {
    email, otp, newPassword,
  })
  if (!data.success) throw new Error('Không thể đặt lại mật khẩu')
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const { data } = await apiClient.put<ApiResponse<void>>(ENDPOINTS.CHANGE_PASSWORD, {
    currentPassword, newPassword,
  })
  if (!data.success) throw new Error('Không thể đổi mật khẩu')
}

export function passwordError(error: unknown, action: 'request' | 'reset' | 'change'): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    if (status === 429) return 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.'
    if (status === 503 && action === 'request') {
      return 'Dịch vụ gửi mã OTP hiện chưa sẵn sàng. Vui lòng thử lại sau.'
    }
    if (status === 400 || status === 422) {
      if (action === 'reset') return 'Vui lòng kiểm tra mã OTP và mật khẩu mới. Nếu mã đã hết hạn, hãy yêu cầu mã mới.'
      if (action === 'change') return 'Vui lòng kiểm tra mật khẩu hiện tại và mật khẩu mới.'
    }
  }
  return authError(error)
}

async function refreshSession(current: Session): Promise<void> {
  try {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(ENDPOINTS.AUTH.REFRESH, {
      refreshToken: current.refreshToken,
    })
    if (session !== current) throw new Error('Phiên đăng nhập đã thay đổi')
    const { accessToken, refreshToken, user } = readSession(response.data)
    current.accessToken = accessToken
    current.refreshToken = refreshToken
    store.dispatch(setUser(user))
  } catch (error: unknown) {
    if (session === current) expire()
    throw error
  } finally {
    current.refreshing = undefined
  }
}

function refresh(): Promise<void> {
  if (!session) return Promise.reject(new Error('Phiên đăng nhập đã kết thúc'))
  session.refreshing ??= refreshSession(session)
  return session.refreshing
}

function expire(): void {
  session = null
  if (store.getState().auth.user) store.dispatch(expireSession())
}

configureBearerSession((): Session | null => session, refresh, expire)

export async function logout(): Promise<void> {
  const current = session
  if (!current) return
  session = null
  store.dispatch(setUser(null))
  await apiClient.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken: current.refreshToken }, {
    headers: { Authorization: 'Bearer ' + current.accessToken },
  })
}

export function authError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Không thể kết nối máy chủ. Vui lòng thử lại.'
    if (error.response.status === 401) return 'Thông tin đăng nhập hoặc mật khẩu không đúng.'
    if (error.response.status === 403) return 'Tài khoản đã bị khóa. Vui lòng liên hệ nhà sách.'
    if (error.response.status === 409) return 'Email này đã được sử dụng.'
    if (error.response.status === 400) return 'Vui lòng kiểm tra lại thông tin đã nhập.'
  }
  return 'Có lỗi xảy ra. Vui lòng thử lại.'
}
