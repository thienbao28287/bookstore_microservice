import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { faEye, faMagnifyingGlass } from '../../../../assets/icons'
import { Status, Toast } from '../../../../components/ui/Feedback'
import { Input } from '../../../../components/ui/Fields'
import { Pagination } from '../../../../components/ui/Pagination'
import { Badge } from '../../../../components/ui/Surfaces'
import { useRequest } from '../../../../hooks/useRequest'
import { formatPrice } from '../../../../utils/formatPrice'
import { statusLabel } from '../../../../utils/orderStatus'
import { getOrderCounts, getOrders, orderStatuses } from '../services/adminOrderService'
import type { OrderPage, OrderStatus } from '../services/adminOrderService'
import { AdminOrderDialog } from './AdminOrderDialog'

const tones = {
  PENDING: 'warning',
  CONFIRMED: 'neutral',
  SHIPPING: 'neutral',
  COMPLETED: 'success',
  CANCELLED: 'error',
} as const

interface TableProps {
  rows: OrderPage['content']
  onView: (id: number) => void
}

function OrderTable({ rows, onView }: TableProps): ReactNode {
  return (
    <table className="admin-table admin-orders-table" aria-label="Đơn hàng">
      <thead>
        <tr>
          <th>Mã đơn</th><th>Người nhận</th><th>Ngày đặt</th><th>Số cuốn</th>
          <th>Tổng tiền</th><th>Trạng thái</th><th>Chi tiết</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((order: OrderPage['content'][number]): ReactNode => (
          <tr key={order.id}>
            <td>{order.code}</td>
            <td>{order.recipientName}<small>{order.recipientPhone}</small></td>
            <td>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</td>
            <td>{order.itemCount}<span className="mobile-label"> cuốn</span></td>
            <td>{formatPrice(order.total)}</td>
            <td><Badge tone={tones[order.status]}>{statusLabel(order.status)}</Badge></td>
            <td className="admin-row-actions">
              <button type="button" aria-label={'Xem đơn ' + order.code} onClick={(): void => onView(order.id)}>
                <FontAwesomeIcon icon={faEye} />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function AdminOrderList(): ReactNode {
  const [query, setQuery] = useState('')
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<number | null>(null)
  const [toast, setToast] = useState<number | null>(null)
  const counts = useRequest(getOrderCounts)

  useEffect((): (() => void) => {
    const timer = setTimeout((): void => {
      setKeyword(query.trim())
      setPage(1)
    }, 300)
    return (): void => clearTimeout(timer)
  }, [query])

  const params = new URLSearchParams({ page: String(page - 1), size: '8' })
  if (keyword) params.set('q', keyword)
  if (status) params.set('status', status)
  const request = params.toString()
  const load = useCallback((signal: AbortSignal): Promise<OrderPage> => getOrders(request, signal), [request])
  const { data, error, retry } = useRequest(load)

  function filter(value: OrderStatus | ''): void {
    setStatus(value)
    setPage(1)
  }

  function refresh(): void {
    setPage(1)
    retry()
    counts.retry()
  }

  function saved(): void {
    setSelected(null)
    setToast(Date.now())
    refresh()
  }

  return (
    <>
      <section className="admin-metrics admin-order-counts" aria-label="Lọc theo trạng thái">
        {(['', ...orderStatuses] as const).map((value: OrderStatus | ''): ReactNode => (
          <button key={value} type="button" className="card admin-metric" aria-pressed={status === value}
            onClick={(): void => filter(value)}>
            {value ? statusLabel(value) : 'Tất cả'}
            <strong>{value ? counts.data?.counts[value] ?? '–' : counts.data?.total ?? '–'}</strong>
          </button>
        ))}
      </section>
      {counts.error && <Status state="error" message="Không thể tải số lượng đơn." onRetry={counts.retry} />}
      <section className="card admin-list" aria-label="Danh sách đơn hàng">
        <div className="admin-filters">
          <div className="admin-search">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
            <Input id="admin-order-search" type="search" label="Tìm đơn hàng"
              placeholder="Mã đơn, người nhận hoặc số điện thoại" value={query} onChange={setQuery} />
          </div>
        </div>
        {error && <Status state="error" message="Không thể tải đơn hàng." onRetry={retry} />}
        {!data && !error && <Status state="loading" message="Đang tải đơn hàng…" />}
        {data && !data.content.length && <Status state="empty" message="Không có đơn hàng phù hợp." />}
        {data && data.content.length > 0 && (
          <>
            <div className="admin-table-area">
              <OrderTable rows={data.content} onView={setSelected} />
            </div>
            <div className="admin-list-footer">
              <span>{data.totalElements} đơn hàng</span>
              <Pagination page={page} pageCount={data.totalPages} onChange={setPage} />
            </div>
          </>
        )}
      </section>
      {selected !== null && <AdminOrderDialog id={selected} onClose={(): void => setSelected(null)}
        onSaved={saved} onRefresh={refresh} />}
      {toast && <Toast key={toast} tone="success" onClose={(): void => setToast(null)}>Đã cập nhật trạng thái đơn hàng.</Toast>}
    </>
  )
}
