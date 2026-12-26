import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { OrderHistory, OrderDetails } from '../../features/client/orders/components/OrderHistory'

export function OrdersPage({ id }: { id?: string }): ReactNode {
  return (
    <main className="orders">
      <nav className="book-path" aria-label="Đường dẫn">
        <Link to={ROUTES.HOME}>Trang chủ</Link> / {
          id ? <><Link to={ROUTES.ORDERS}>Đơn hàng của tôi</Link> / Chi tiết đơn hàng</> : 'Đơn hàng của tôi'
        }
      </nav>
      {id ? <OrderDetails key={id} id={id} /> : <OrderHistory />}
    </main>
  )
}
