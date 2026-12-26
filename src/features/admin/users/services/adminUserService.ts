import axios from 'axios'
import { z } from 'zod'
import { apiClient, getData } from '../../../../services/apiClient'
import { ENDPOINTS } from '../../../../services/endpoints'

const count = z.number().int().nonnegative()
const userSchema = z.object({
  id: z.number().int(),
  fullName: z.string().nullish(),
  email: z.string().nullish(),
  phone: z.string().nullish(),
  role: z.string(),
  active: z.boolean(),
  createdAt: z.string(),
})
const detailSchema = userSchema.extend({ updatedAt: z.string(), orderCount: count })
const pageSchema = z.object({
  content: z.array(userSchema),
  totalPages: count,
  totalElements: count,
})

export type AdminUser = z.infer<typeof userSchema>
export type UserDetail = z.infer<typeof detailSchema>
export type UserPage = z.infer<typeof pageSchema>

export function roleLabel(role: string): string {
  if (role === 'ADMIN') return 'Quản trị viên'
  if (role === 'CUSTOMER') return 'Khách hàng'
  return role
}

export async function getUsers(query: string, signal: AbortSignal): Promise<UserPage> {
  return pageSchema.parse(await getData<unknown>(ENDPOINTS.ADMIN.USERS + '?' + query, signal))
}

export async function getUser(id: number, signal: AbortSignal): Promise<UserDetail> {
  return detailSchema.parse(await getData<unknown>(ENDPOINTS.ADMIN.USER(id), signal))
}

export async function setUserActive(id: number, active: boolean): Promise<void> {
  const { data } = await apiClient.patch<{ success: boolean; data: unknown }>(ENDPOINTS.ADMIN.USER_STATUS(id), { active })
  if (!data.success) throw new Error('Không thể cập nhật tài khoản')
  const user = userSchema.parse(data.data)
  if (user.id !== id || user.active !== active) throw new Error('Trạng thái tài khoản chưa được xác nhận')
}

export function userUpdateError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    if (status === 400) return 'Không thể khóa hoặc mở khóa tài khoản đang đăng nhập.'
    if (status === 403) return 'Bạn không có quyền cập nhật tài khoản.'
    if (status === 404) return 'Tài khoản không còn tồn tại.'
  }
  return 'Chưa xác nhận được kết quả. Vui lòng tải lại thông tin tài khoản.'
}
