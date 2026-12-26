import axios from 'axios'
import { z } from 'zod'
import { apiClient, getData } from '../../../../services/apiClient'
import { ENDPOINTS } from '../../../../services/endpoints'

const count = z.number().int().nonnegative()
const promotionSchema = z.object({
  id: z.number().int(),
  code: z.string(),
  name: z.string(),
  discountType: z.enum(['percent', 'fixed']),
  amount: z.number(),
  maxDiscount: z.number().nullish(),
  minOrder: z.number().nullish(),
  usageLimit: count.nullish(),
  usedCount: count,
  startsAt: z.string(),
  endsAt: z.string(),
  active: z.boolean(),
  state: z.enum(['RUNNING', 'UPCOMING', 'EXPIRED', 'DISABLED', 'EXHAUSTED']),
})
const pageSchema = z.object({
  content: z.array(promotionSchema),
  totalElements: count,
  totalPages: count,
})

export type Promotion = z.infer<typeof promotionSchema>
export type PromotionPage = z.infer<typeof pageSchema>
export type PromotionRequest = Omit<Promotion, 'id' | 'state' | 'usedCount'>

export async function getPromotions(query: string, signal: AbortSignal): Promise<PromotionPage> {
  return pageSchema.parse(await getData<unknown>(ENDPOINTS.ADMIN.PROMOTIONS + '?' + query, signal))
}

export async function savePromotion(values: PromotionRequest, id?: number): Promise<void> {
  const response = id === undefined
    ? await apiClient.post<{ success: boolean }>(ENDPOINTS.ADMIN.PROMOTIONS, values)
    : await apiClient.put<{ success: boolean }>(ENDPOINTS.ADMIN.PROMOTION(id), values)
  if (!response.data.success) throw new Error('Không thể lưu khuyến mãi')
}

export async function deletePromotion(id: number): Promise<boolean> {
  const { data } = await apiClient.delete<{ success: boolean; data: unknown }>(ENDPOINTS.ADMIN.PROMOTION(id))
  if (!data.success) throw new Error('Không thể xóa khuyến mãi')
  return z.object({ deleted: z.boolean() }).parse(data.data).deleted
}

export function promotionError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    if (status === 403) return 'Bạn không có quyền quản lý khuyến mãi.'
    if (status === 404) return 'Khuyến mãi không còn tồn tại. Vui lòng tải lại danh sách.'
    if (status === 409) return 'Mã khuyến mãi đã tồn tại.'
    if (status === 400) return 'Vui lòng kiểm tra thông tin khuyến mãi. Mã đã dùng trong đơn hàng không thể đổi.'
  }
  return 'Chưa xác nhận được kết quả. Vui lòng kiểm tra lại danh sách trước khi thử lại.'
}
