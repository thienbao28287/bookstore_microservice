import { useCallback } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Status } from '../../../components/ui/Feedback'
import { Badge, Card } from '../../../components/ui/Surfaces'
import { ROUTES } from '../../../constants/routes'
import { useRequest } from '../../../hooks/useRequest'
import { formatPrice } from '../../../utils/formatPrice'
import { BookCover } from '../../books/components/BookCard'
import { getOrders } from '../services/orderService'
import type { OrderDetail, OrderSummary } from '../services/orderService'

const labels: Record<string, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  PROCESSING: 'Đang xử lý',
  SHIPPING: 'Đang giao',
  DELIVERED: 'Đã giao',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
}

function statusLabel(status: string): string {
  return labels[status] ?? status
}

function OrderHeader({ order }: { order: OrderSummary | OrderDetail }): ReactNode {
  const date = new Date(order.createdAt)
  const tone = order.status === 'PENDING' ? 'warning' : order.status === 'CANCELLED' ? 'error' : 'success'
  return (
    <header className="order-header">
      <strong>{order.code}</strong>
      <time dateTime={order.createdAt}>{date.toLocaleDateString('vi-VN')}</time>
      <Badge tone={tone}>{statusLabel(order.status)}</Badge>
    </header>
  )
}

export function OrderHistory(): ReactNode {
  const load = useCallback((signal: AbortSignal): ReturnType<typeof getOrders> =>
    getOrders(1, '', signal), [])
  const result = useRequest(load)
  const data = result.data

  return (
    <>
      <div className="shelf-heading">
        <h1>Đơn hàng của tôi</h1>
      </div>
      {result.error && <Status state="error" message="Không thể tải đơn hàng." onRetry={result.retry} />}
      {!data && !result.error && <Status state="loading" message="Đang tải đơn hàng…" />}
      {data && (
        <>
          {!data.content.length && (
            <Status state="empty" message={'Bạn chưa có đơn hàng nào.'} />
          )}
          <div className="order-list">
            {data.content.map((order: OrderSummary): ReactNode => (
              <Card key={order.id}>
                <OrderHeader order={order} />
                <div className="order-row">
                  <BookCover book={{ title: order.firstTitle, imageUrl: order.firstImageUrl }} />
                  <div>
                    <strong>{order.firstTitle}</strong>
                    <p>{order.itemCount} cuốn</p>
                  </div>
                  <div className="order-actions">
                    <strong className="order-total">{formatPrice(order.total)}</strong>
                    <Link className="btn btn-outline" to={{ pathname: ROUTES.order(order.id) }}>
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </>
  )
}
