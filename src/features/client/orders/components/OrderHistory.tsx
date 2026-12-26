import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Notice, Status } from '../../../../components/ui/Feedback'
import { Select } from '../../../../components/ui/Fields'
import { Pagination } from '../../../../components/ui/Pagination'
import { Badge, Card } from '../../../../components/ui/Surfaces'
import { ROUTES } from '../../../../constants/routes'
import { useRequest } from '../../../../hooks/useRequest'
import { formatPrice } from '../../../../utils/formatPrice'
import { BookCover } from '../../books/components/BookCard'
import type { OrderItem } from '../../checkout/services/checkoutService'
import { getOrder, getOrders } from '../services/orderService'
import type { OrderDetail, OrderSummary } from '../services/orderService'
import { CancelOrder } from './CancelOrder'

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
  const [params, setParams] = useSearchParams()
  const [seenStatuses, setSeenStatuses] = useState<string[]>([])
  const status = params.get('status') ?? ''
  const requestedPage = Number(params.get('page'))
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const load = useCallback((signal: AbortSignal): ReturnType<typeof getOrders> =>
    getOrders(page, status, signal), [page, status])
  const result = useRequest(load)
  const data = result.data

  const statuses = data?.content.map((order: OrderSummary): string => order.status) ?? []
  const options = [...new Set([...seenStatuses, ...statuses, status])].filter(Boolean)

  function changeFilter(value: string): void {
    setSeenStatuses(options)
    setParams(value ? { status: value } : {})
  }

  function changePage(next: number): void {
    setSeenStatuses(options)
    const query = new URLSearchParams(params)
    query.set('page', String(next))
    setParams(query)
  }

  return (
    <>
      <div className="shelf-heading">
        <h1>Đơn hàng của tôi</h1>
        <Select id="order-status" label="Trạng thái" value={status}
          onChange={changeFilter}
          options={[
            { value: '', label: 'Tất cả trạng thái' },
            ...options.map((value: string) => ({ value, label: statusLabel(value) })),
          ]} />
      </div>
      {result.error && <Status state="error" message="Không thể tải đơn hàng." onRetry={result.retry} />}
      {!data && !result.error && <Status state="loading" message="Đang tải đơn hàng…" />}
      {data && (
        <>
          {!data.content.length && (
            <Status state="empty" message={status ? 'Không có đơn hàng ở trạng thái này.' : 'Bạn chưa có đơn hàng nào.'} />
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
                    <Link className="btn btn-outline" to={{ pathname: ROUTES.order(order.id), search: params.toString() }}>
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <Pagination page={page} pageCount={data.totalPages} onChange={changePage} />
        </>
      )}
    </>
  )
}

export function OrderDetails({ id }: { id: string }): ReactNode {
  const [updated, setUpdated] = useState<OrderDetail | null>(null)
  const [feedback, setFeedback] = useState('')
  const orderId = Number(id)
  const valid = /^\d+$/.test(id) && Number.isSafeInteger(orderId) && orderId > 0
  const load = useCallback((signal: AbortSignal): Promise<OrderDetail | null> =>
    valid ? getOrder(orderId, signal) : Promise.resolve(null), [orderId, valid])
  const result = useRequest(load)
  const order = updated ?? result.data
  const [params] = useSearchParams()
  return (
    <>
      <div className="shelf-heading">
        <h1>Chi tiết đơn hàng</h1>
        <Link to={{ pathname: ROUTES.ORDERS, search: params.toString() }}>Quay lại danh sách</Link>
      </div>
      {(!valid || result.missing) && <Status state="empty" message="Không tìm thấy đơn hàng." />}
      {valid && result.error && !result.missing && (
        <Status state="error" message="Không thể tải chi tiết đơn hàng." onRetry={result.retry} />
      )}
      {valid && !result.error && !order && <Status state="loading" message="Đang tải chi tiết đơn hàng…" />}
      {feedback && <Notice tone={order?.status === 'CANCELLED' ? 'success' : 'warning'}>{feedback}</Notice>}
      {order && (
        <Card>
          <OrderHeader order={order} />
          {order.items.map((item: OrderItem): ReactNode => (
            <div className="order-row" key={item.bookId}>
              <BookCover book={item} />
              <div><strong>{item.title}</strong><p>{item.quantity} cuốn</p></div>
              <strong className="order-total">{formatPrice(item.lineTotal)}</strong>
            </div>
          ))}
          <div className="order-details">
            <section>
              <h2>Thông tin nhận hàng</h2>
              <p>{order.recipientName} · {order.recipientPhone}</p>
              <p>{order.shippingAddress}</p>
              {order.note && <p>Ghi chú {order.note}</p>}
              {order.cancelReason && <p>Lý do hủy {order.cancelReason}</p>}
              <p>{order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : order.paymentMethod}</p>
            </section>
            <dl className="order-summary">
              <div><dt>Tạm tính</dt><dd>{formatPrice(order.subtotal)}</dd></div>
              <div><dt>Giảm giá {order.promotionCode}</dt><dd>{formatPrice(order.discount)}</dd></div>
              <div><dt>Phí vận chuyển</dt><dd>{formatPrice(order.shippingFee)}</dd></div>
              <div className="order-total"><dt>Tổng cộng</dt><dd>{formatPrice(order.total)}</dd></div>
            </dl>
          </div>
          {order.cancellable && (
            <CancelOrder order={order} onUpdate={(next: OrderDetail, message: string): void => {
              setUpdated(next)
              setFeedback(message)
            }} />
          )}
        </Card>
      )}
    </>
  )
}
