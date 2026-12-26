import axios from 'axios'
import { store } from '../../../../app/store'
import { apiClient, getData } from '../../../../services/apiClient'
import { ENDPOINTS } from '../../../../services/endpoints'
import { setUser } from '../../auth/slices/authSlice'
import type { UserInfo } from '../../auth/slices/authSlice'
import type { ProfileValues } from '../schemas/profileSchema'

export interface Profile extends UserInfo {
  address: string | null
}

export function getProfile(signal: AbortSignal): Promise<Profile> {
  return getData<Profile>(ENDPOINTS.PROFILE, signal)
}

export async function updateProfile(values: ProfileValues): Promise<Profile> {
  const response = await apiClient.put<{ success: boolean; data: Profile }>(ENDPOINTS.PROFILE, values)
  const { success, data } = response.data
  if (!success || !data?.email) throw new Error('Không thể cập nhật hồ sơ')
  const user = store.getState().auth.user
  if (user && user.id === data.id) {
    store.dispatch(setUser({ ...user, fullName: data.fullName, email: data.email, phone: data.phone }))
  }
  return data
}

export function profileError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    if (status === 409) return 'Email hoặc số điện thoại đã được sử dụng.'
    if (status === 400) return 'Vui lòng kiểm tra lại thông tin tài khoản.'
    if (status === 403) return 'Bạn không có quyền cập nhật hồ sơ này.'
    if (!error.response) return 'Không thể kết nối máy chủ. Vui lòng thử lại.'
  }
  return 'Không thể lưu hồ sơ. Vui lòng thử lại.'
}
