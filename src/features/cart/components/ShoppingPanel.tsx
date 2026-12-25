import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { Status, Notice } from '../../../components/ui/Feedback'
import { Pagination } from '../../../components/ui/Pagination'
import { Modal } from '../../../components/ui/Surfaces'
import { ROUTES } from '../../../constants/routes'
import { useRequest } from '../../../hooks/useRequest'
import { formatPrice } from '../../../utils/formatPrice'
import { getFavorites, getCart, changeFavorite, removeFromCart } from '../services/shoppingService'
import type { Page } from '../../books/services/bookService'
import type { CartItem, Favorite, Cart } from '../services/shoppingService'

interface PanelProps {
  panel: 'cart' | 'favorites'
  onClose: () => void
}

export function ShoppingPanel({ panel, onClose }: PanelProps): ReactNode {
  const [page, setPage] = useState(1)
  const [removing, setRemoving] = useState<number | null>(null)
  const [error, setError] = useState(false)
  const cart = panel === 'cart'
  const load = useCallback((signal: AbortSignal): Promise<Cart | Page<Favorite>> =>
    cart ? getCart(signal) : getFavorites(page - 1, signal), [cart, page])
  const result = useRequest(load)
  const data = result.data

  async function remove(id: number): Promise<void> {
    setError(false)
    setRemoving(id)
    try {
      if (cart) await removeFromCart(id)
      else await changeFavorite(id, false)
      if (data && 'content' in data && data.content.length === 1 && page > 1) setPage(page - 1)
      else result.retry()
    } catch {
      setError(true)
    } finally {
      setRemoving(null)
    }
  }

  function row(id: number, title: string, price: number, note?: string): ReactNode {
    return (
      <div className="cart-line" key={id}>
        <Link to={ROUTES.book(id)} onClick={onClose}>{title}</Link>
        {note && <p>{note}</p>}
        <div className="cart-line-controls">
          <strong>{formatPrice(price)}</strong>
          <Button variant="outline" disabled={removing !== null} loading={removing === id}
            onClick={(): void => { void remove(id) }}>Xóa</Button>
        </div>
      </div>
    )
  }

  return (
    <Modal title={cart ? 'Giỏ hàng' : 'Sách yêu thích'} onClose={onClose}>
      {error && <Notice tone="error">Không thể xóa sách. Vui lòng thử lại.</Notice>}
      {result.error && <Status state="error" message="Không thể tải dữ liệu." onRetry={result.retry} />}
      {!data && !result.error && <Status state="loading" message="Đang tải…" />}
      {data && 'items' in data && (
        <>
          {!data.items.length && <Status state="empty" message="Giỏ hàng đang trống." />}
          {data.items.map((item: CartItem): ReactNode =>
            row(item.bookId, item.title, item.lineTotal, 'Số lượng: ' + item.quantity + (item.note ? ' · ' + item.note : '')))}
          {data.items.length > 0 && <p className="order-total">Tạm tính {formatPrice(data.subtotal)}</p>}
        </>
      )}
      {data && 'content' in data && (
        <>
          {!data.content.length && <Status state="empty" message="Bạn chưa có sách yêu thích." />}
          {data.content.map((item: Favorite): ReactNode => row(item.id, item.title, item.price))}
          <Pagination page={page} pageCount={data.totalPages} onChange={setPage} />
        </>
      )}
    </Modal>
  )
}
