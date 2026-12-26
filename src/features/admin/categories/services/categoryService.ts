import axios from 'axios'
import { z } from 'zod'
import { apiClient, getData } from '../../../../services/apiClient'
import { ENDPOINTS } from '../../../../services/endpoints'
import type { CategoryValues } from '../schemas/categorySchema'

const categoryResponse = z.object({
  id: z.number().int(),
  name: z.string(),
  description: z.string().nullable(),
  active: z.boolean(),
  bookCount: z.number().int().nonnegative(),
})

export type AdminCategory = z.infer<typeof categoryResponse>

export async function getCategories(signal: AbortSignal): Promise<AdminCategory[]> {
  const data = await getData<unknown>(ENDPOINTS.ADMIN.CATEGORIES, signal)
  return z.array(categoryResponse).parse(data)
}

export async function saveCategory(values: CategoryValues, id?: number): Promise<void> {
  const response = id === undefined
    ? await apiClient.post<{ success: boolean }>(ENDPOINTS.ADMIN.CATEGORIES, values)
    : await apiClient.put<{ success: boolean }>(ENDPOINTS.ADMIN.CATEGORY(id), values)
  if (!response.data.success) throw new Error('Không thể lưu danh mục')
}

export async function deleteCategory(id: number): Promise<void> {
  const { data } = await apiClient.delete<{ success: boolean }>(ENDPOINTS.ADMIN.CATEGORY(id))
  if (!data.success) throw new Error('Không thể xóa danh mục')
}

export function categoryError(error: unknown, deleting: boolean): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    if (status === 403) return 'Bạn không có quyền quản lý danh mục.'
    if (status === 404) return 'Danh mục không còn tồn tại. Vui lòng tải lại danh sách.'
    if (status === 409) return deleting
      ? 'Danh mục còn sách. Hãy chuyển sách sang danh mục khác trước khi xóa.'
      : 'Tên danh mục đã tồn tại.'
    if (status === 400) return 'Vui lòng kiểm tra thông tin danh mục.'
  }
  return 'Chưa xác nhận được kết quả. Vui lòng kiểm tra lại danh sách trước khi thử lại.'
}
