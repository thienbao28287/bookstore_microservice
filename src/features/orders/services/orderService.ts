import { getData } from '../../../services/apiClient'
import { ENDPOINTS } from '../../../services/endpoints'
import type { Page } from '../../books/services/bookService'
import type { OrderItem } from '../../checkout/services/checkoutService'

export interface OrderSummary {
  id: number
  code: string
  status: string
  itemCount: number
  firstTitle: string
  firstImageUrl: string | null
  total: number
  createdAt: string
}

export interface OrderDetail extends Pick<OrderSummary, 'id' | 'code' | 'status' | 'total' | 'createdAt'> {
  recipientName: string
  recipientPhone: string
  shippingAddress: string
  note: string | null
  paymentMethod: string
  promotionCode: string | null
  subtotal: number
  discount: number
  shippingFee: number
  cancelReason: string | null
  items: OrderItem[]
}

export function getOrders(page: number, status: string, signal: AbortSignal): Promise<Page<OrderSummary>> {
  const query = new URLSearchParams({ page: String(page - 1), size: '20' })
  if (status) query.set('status', status)
  return getData<Page<OrderSummary>>(ENDPOINTS.SHOPPING.ORDERS + '?' + query.toString(), signal)
}

export function getOrder(id: number, signal: AbortSignal): Promise<OrderDetail> {
  return getData<OrderDetail>(ENDPOINTS.SHOPPING.ORDER(id), signal)
}
