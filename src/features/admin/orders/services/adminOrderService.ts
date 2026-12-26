import axios from 'axios'
import { z } from 'zod'
import { apiClient, getData } from '../../../../services/apiClient'
import { ENDPOINTS } from '../../../../services/endpoints'

export const orderStatuses = ['PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELLED'] as const
const status = z.enum(orderStatuses)
const count = z.number().int().nonnegative()
const countsSchema = z.object({ counts: z.record(status, count), total: count })
const orderSchema = z.object({
  id: z.number().int(),
  code: z.string(),
  status,
  recipientName: z.string(),
  recipientPhone: z.string(),
  total: z.number(),
  createdAt: z.string(),
})
const pageSchema = z.object({
  content: z.array(orderSchema.extend({ itemCount: count })),
  totalPages: count,
  totalElements: count,
})
const detailSchema = orderSchema.extend({
  customerName: z.string().nullish(),
  customerEmail: z.string().nullish(),
  shippingAddress: z.string(),
  note: z.string().nullish(),
  paymentMethod: z.string(),
  promotionCode: z.string().nullish(),
  subtotal: z.number(),
  discount: z.number(),
  shippingFee: z.number(),
  cancelReason: z.string().nullish(),
  nextStatuses: z.array(status),
  items: z.array(z.object({
    title: z.string(),
    unitPrice: z.number(),
    quantity: count,
    lineTotal: z.number(),
  })),
})

export type OrderStatus = z.infer<typeof status>
export type OrderDetail = z.infer<typeof detailSchema>
export type OrderPage = z.infer<typeof pageSchema>

export async function getOrderCounts(signal: AbortSignal): Promise<z.infer<typeof countsSchema>> {
  return countsSchema.parse(await getData<unknown>(ENDPOINTS.ADMIN.ORDER_COUNTS, signal))
}

export async function getOrders(query: string, signal: AbortSignal): Promise<OrderPage> {
  return pageSchema.parse(await getData<unknown>(ENDPOINTS.ADMIN.ORDERS + '?' + query, signal))
}

export async function getOrder(id: number, signal: AbortSignal): Promise<OrderDetail> {
  return detailSchema.parse(await getData<unknown>(ENDPOINTS.ADMIN.ORDER(id), signal))
}

export async function updateOrderStatus(id: number, next: OrderStatus, reason: string): Promise<void> {
  const payload = next === 'CANCELLED' && reason ? { status: next, reason } : { status: next }
  const { data } = await apiClient.patch<{ success: boolean }>(ENDPOINTS.ADMIN.ORDER_STATUS(id), payload)
  if (!data.success) throw new Error('Không thể cập nhật đơn hàng.')
}

export function orderUpdateError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 409) return 'Trạng thái đơn đã thay đổi. Vui lòng tải lại thông tin đơn.'
    if (error.response?.status === 404) return 'Không tìm thấy đơn hàng.'
    if (error.response?.status === 403) return 'Bạn không có quyền cập nhật đơn hàng.'
  }
  return 'Không thể xác nhận kết quả cập nhật. Vui lòng tải lại thông tin đơn.'
}
