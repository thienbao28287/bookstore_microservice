import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCartShopping, faHeart } from '@fortawesome/free-solid-svg-icons'
import { faHeart as faHeartOutline } from '@fortawesome/free-regular-svg-icons'
import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import type { RootState } from '../../../../app/store'
import { Button } from '../../../../components/ui/Button'
import { Quantity } from '../../../../components/ui/Controls'
import { Notice, Status } from '../../../../components/ui/Feedback'
import { ROUTES } from '../../../../constants/routes'
import { useRequest } from '../../../../hooks/useRequest'
import { addToCart, changeFavorite, getFavorite, MAX_CART_QUANTITY } from '../../cart/services/shoppingService'
import type { BookDetail } from '../services/bookService'

export type CartFeedback = { message: string; totalQuantity: number } | { error: string }

interface BookActionsProps {
  book: BookDetail
  onCart: (feedback: CartFeedback) => void
}

export function BookActions({ book, onCart }: BookActionsProps): ReactNode {
  const user = useSelector((state: RootState) => state.auth.user)
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [pending, setPending] = useState<'cart' | 'favorite' | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState<boolean | null>(null)
  const loadFavorite = useCallback((signal: AbortSignal): Promise<boolean> =>
    user ? getFavorite(book.id, signal) : Promise.resolve(false), [book.id, user])
  const favorite = useRequest(loadFavorite)
  const isFavorite = saved ?? favorite.data
  const max = Math.min(book.stock, MAX_CART_QUANTITY)
  const unavailable = book.status !== 'ACTIVE' || max < 1

  async function handleAction(action: 'cart' | 'favorite'): Promise<void> {
    if (!user) {
      navigate(ROUTES.LOGIN, { state: { from: ROUTES.book(book.id) } })
      return
    }
    if (pending) return
    setPending(action)
    setMessage('')
    setError('')
    try {
      if (action === 'cart') {
        const cart = await addToCart(book.id, quantity)
        onCart({ message: 'Đã thêm ' + book.title + ' vào giỏ hàng.', totalQuantity: cart.totalQuantity })
      } else {
        const updated = await changeFavorite(book.id, !isFavorite)
        setSaved(updated)
        setMessage(updated ? 'Đã thêm vào yêu thích.' : 'Đã bỏ khỏi yêu thích.')
      }
    } catch (cause: unknown) {
      const status = axios.isAxiosError(cause) ? cause.response?.status : undefined
      if (action === 'cart') {
        onCart({ error: status === 400 || status === 409
          ? 'Không thể thêm ' + book.title + '. Vui lòng kiểm tra số lượng trong giỏ và tồn kho.'
          : 'Không thể thêm sách vào giỏ hàng. Vui lòng thử lại.' })
      } else {
        setError('Không thể thực hiện thao tác. Vui lòng thử lại.')
      }
    } finally {
      setPending(null)
    }
  }

  return (
    <>
      <div className="actions">
        <strong>Số lượng</strong>
        <Quantity value={quantity} onChange={setQuantity} max={max} disabled={unavailable || !!pending} />
      </div>
      <div className="actions detail-actions">
        <Button loading={pending === 'cart'} disabled={unavailable || !!pending}
          onClick={(): void => { void handleAction('cart') }}>
          <FontAwesomeIcon icon={faCartShopping} /> Thêm vào giỏ hàng
        </Button>
        <Button variant="outline" pressed={!!isFavorite} disabled={!!pending || isFavorite === null}
          loading={pending === 'favorite'} onClick={(): void => { void handleAction('favorite') }}>
          <FontAwesomeIcon icon={isFavorite ? faHeart : faHeartOutline} />
          {isFavorite ? 'Đã yêu thích' : 'Yêu thích'}
        </Button>
      </div>
      {favorite.error && <Status state="error" message="Không thể kiểm tra yêu thích." onRetry={favorite.retry} />}
      {message && <Notice tone="success">{message}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
    </>
  )
}
