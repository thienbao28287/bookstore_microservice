import { faArrowLeft, faTrashCan } from '../../../../assets/icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import axios from 'axios'
import { useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../../../components/ui/Button'
import { Quantity } from '../../../../components/ui/Controls'
import { Notice, Status } from '../../../../components/ui/Feedback'
import { Badge } from '../../../../components/ui/Surfaces'
import { ROUTES } from '../../../../constants/routes'
import { formatPrice } from '../../../../utils/formatPrice'
import { BookCover } from '../../books/components/BookCard'
import { MAX_CART_QUANTITY, removeFromCart, updateCartItem } from '../services/shoppingService'
import type { Cart, CartItem } from '../services/shoppingService'

interface CartLineProps {
  item: CartItem
  busy: boolean
  onChange: (quantity: number) => void
  onRemove: () => void
  onFadeOut?: () => void
  onClose: () => void
}

function CartLine({ item, busy, onChange, onRemove, onClose, onFadeOut }: CartLineProps): ReactNode {
  const listPrice = item.listPrice ?? item.price
  const discount = listPrice > item.price ? Math.round((1 - item.price / listPrice) * 100) : 0
  const max = Math.min(item.stock, MAX_CART_QUANTITY)
  return (
    <div className={onFadeOut ? 'cart-row cart-row-leaving' : 'cart-row'} inert={!!onFadeOut}
      onAnimationEnd={onFadeOut}>
      <Link className="cart-book" to={ROUTES.book(item.bookId)} onClick={onClose}>
        <BookCover book={item} />
        <div>
          <strong>{item.title}</strong>
          <p className="book-author">{item.author}</p>
          {!item.available && <Badge tone="warning">{item.note || 'Sách hiện không khả dụng'}</Badge>}
        </div>
      </Link>
      <div className="book-price">
        <strong>{formatPrice(item.price)}</strong>
        {listPrice > item.price && (
          <>
            <del>{formatPrice(listPrice)}</del>
            {discount > 0 && <Badge tone="success">−{discount}%</Badge>}
          </>
        )}
      </div>
      <Quantity value={item.quantity} max={max} disabled={busy || !item.available} onChange={onChange} />
      <strong className="order-total">{formatPrice(item.lineTotal)}</strong>
      <button type="button" className="remove-line" disabled={busy} aria-label={'Xóa ' + item.title}
        onClick={onRemove}><FontAwesomeIcon icon={faTrashCan} /></button>
    </div>
  )
}

interface CartSummaryProps {
  initial: Cart
  onCountChange: (count: number) => void
  note: string
  onNoteChange: (note: string) => void
  onClose: () => void
}

export function CartSummary({ initial, onCountChange, note, onNoteChange, onClose }: CartSummaryProps): ReactNode {
  const navigate = useNavigate()
  const location = useLocation()
  const [cart, setCart] = useState(initial)
  const [removal, setRemoval] = useState<{ id: number; updated: Cart } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const previousControl = useRef<HTMLElement | null>(null)
  const continueButton = useRef<HTMLButtonElement>(null)
  const savings = cart.items.reduce((sum: number, item: CartItem): number =>
    sum + Math.max(0, (item.listPrice ?? item.price) - item.price) * item.quantity, 0)

  useLayoutEffect((): void => {
    if (busy || !previousControl.current) return
    if (document.activeElement === document.body) {
      previousControl.current.focus()
      if (document.activeElement === document.body) continueButton.current?.focus()
    }
    previousControl.current = null
  }, [busy])

  function applyCart(updated: Cart): void {
    setCart(updated)
    setRemoval(null)
    setBusy(false)
    onCountChange(updated.totalQuantity)
    if (!updated.items.length) onNoteChange('')
  }

  async function changeItem(bookId: number, quantity?: number): Promise<void> {
    if (busy) return
    previousControl.current = document.querySelector<HTMLElement>(':focus')
    setBusy(true)
    setError('')
    try {
      const updated = quantity === undefined
        ? await removeFromCart(bookId)
        : await updateCartItem(bookId, quantity)
      if (quantity === undefined && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        setRemoval({ id: bookId, updated })
      } else {
        applyCart(updated)
      }
    } catch (cause: unknown) {
      setError(axios.isAxiosError(cause) && cause.response?.status === 409
        ? 'Tồn kho đã thay đổi. Vui lòng mở lại giỏ hàng để kiểm tra.'
        : 'Không thể cập nhật giỏ hàng. Vui lòng thử lại.')
      setBusy(false)
    }
  }

  const continueShopping = (
    <button type="button" className="cart-continue" ref={continueButton} onClick={onClose}>
      <FontAwesomeIcon icon={faArrowLeft} /> Tiếp tục mua hàng
    </button>
  )

  return (
    <>
      <h3>Giỏ hàng của bạn ({cart.totalQuantity} cuốn)</h3>
      {error && <Notice tone="error">{error}</Notice>}
      {!cart.items.length ? <Status state="empty" message="Giỏ hàng đang trống." /> : (
        <>
          <div className="cart-list" aria-busy={busy}>
            <div className="cart-row cart-head">
              <span>Thông tin sản phẩm</span>
              <span>Đơn giá</span>
              <span>Số lượng</span>
              <span>Thành tiền</span>
            </div>
            {cart.items.map((item: CartItem): ReactNode => (
              <CartLine key={item.bookId} item={item} busy={busy} onClose={onClose}
                onFadeOut={removal?.id === item.bookId ? (): void => applyCart(removal.updated) : undefined}
                onChange={(quantity: number): void => { void changeItem(item.bookId, quantity) }}
                onRemove={(): void => { void changeItem(item.bookId) }} />
            ))}
          </div>
          <div className="cart-footer">
            <textarea className="field-control" aria-label="Ghi chú cho đơn hàng"
              placeholder="Ghi chú cho đơn hàng" rows={3} maxLength={500} value={note}
              onChange={(event: ChangeEvent<HTMLTextAreaElement>): void => onNoteChange(event.target.value)} />
            <div className="cart-totals">
              <dl className="order-summary" aria-live="polite">
                <div><dt>Tạm tính</dt><dd className="order-total">{formatPrice(cart.subtotal)}</dd></div>
                <div><dt>Tiết kiệm</dt><dd className="order-total">{formatPrice(savings)}</dd></div>
              </dl>
              <Button disabled={busy || cart.hasUnavailable} onClick={(): void => {
                navigate(ROUTES.CHECKOUT, { state: { note, from: location.pathname + location.search } })
              }}>Tiến hành thanh toán</Button>
              {cart.hasUnavailable && <small>Vui lòng xóa sách không khả dụng.</small>}
            </div>
          </div>
        </>
      )}
      {continueShopping}
    </>
  )
}
