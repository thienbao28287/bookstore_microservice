import axios from 'axios'
import { apiClient, getData } from '../../../services/apiClient'
import { ENDPOINTS } from '../../../services/endpoints'
import type { CheckoutValues } from '../schemas/checkoutSchema'

export interface Profile {
  email: string
  fullName: string
  phone: string | null
  address: string | null
}

export interface OrderItem {
  bookId: number
  title: string
  imageUrl: string | null
  quantity: number
  lineTotal: number
}

export interface OrderPreview {
  items: OrderItem[]
  subtotal: number
  discount: number
  shippingFee: number
  total: number
  promotion: { code: string; applied: boolean; message: string } | null
  problems: string[]
}

export interface OrderReceipt {
  id: number
  code: string
  total: number
}

interface Response<T> {
  success: boolean
  data: T
}

export function getProfile(signal: AbortSignal): Promise<Profile> {
  return getData<Profile>(ENDPOINTS.PROFILE, signal)
}

export async function previewOrder(code: string, signal: AbortSignal): Promise<OrderPreview> {
  const response = await apiClient.post<Response<OrderPreview>>(
    ENDPOINTS.SHOPPING.PREVIEW, code ? { promotionCode: code } : {}, { signal }
  )
  const { data, success } = response.data
  if (!success || !Array.isArray(data?.items) || !Array.isArray(data.problems)) {
    throw new Error('Không thể xem trước đơn hàng')
  }
  return data
}

export async function placeOrder(values: CheckoutValues, preview: OrderPreview): Promise<OrderReceipt> {
  const response = await apiClient.post<Response<OrderReceipt>>(ENDPOINTS.SHOPPING.ORDERS, {
    ...values,
    paymentMethod: 'COD',
    expectedTotal: preview.total,
    promotionCode: preview.promotion?.applied ? preview.promotion.code : undefined,
  })
  const { data, success } = response.data
  if (!success || !data?.code) throw new Error('Không thể xác nhận đơn hàng')
  return data
}

export function orderError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    if (status === 400 || status === 409) {
      return 'Vui lòng kiểm tra thông tin nhận hàng, số lượng sách và tổng tiền trước khi đặt lại.'
    }
    if (status === 403) return 'Tài khoản của bạn không có quyền đặt hàng.'
  }
  return 'Chưa xác nhận được kết quả đặt hàng. Vui lòng kiểm tra đơn hàng trước khi thử lại.'
}
