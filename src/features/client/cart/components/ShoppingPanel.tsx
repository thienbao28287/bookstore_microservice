import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../../components/ui/Button'
import { Status, Notice } from '../../../../components/ui/Feedback'
import { Pagination } from '../../../../components/ui/Pagination'
import { FadingList } from '../../../../components/ui/FadingList'
import type { Page } from '../../books/services/bookService'
import { Modal } from '../../../../components/ui/Surfaces'
import { ROUTES } from '../../../../constants/routes'
import { useRequest } from '../../../../hooks/useRequest'
import { formatPrice } from '../../../../utils/formatPrice'
import { getFavorites, getCart, changeFavorite } from '../services/shoppingService'
import type { Favorite } from '../services/shoppingService'
import { CartSummary } from './CartSummary'

export type Panel = 'favorites' | 'cart'

interface ShoppingPanelProps {
  panel: Panel
  note: string
  onCountChange: (count: number) => void
  onNoteChange: (note: string) => void
  onClose: () => void
}

function FavoritesPanel({ onClose }: { onClose: () => void }): ReactNode {
  const [page, setPage] = useState(1)
  const [removing, setRemoving] = useState<number | null>(null)
  const [error, setError] = useState(false)
  const load = useCallback((signal: AbortSignal): ReturnType<typeof getFavorites> =>
    getFavorites(page - 1, signal), [page])
  const result = useRequest(load)
  const data = result.data

  async function remove(id: number): Promise<void> {
    setError(false)
    setRemoving(id)
    try {
      await changeFavorite(id, false)
      if (data?.content.length === 1 && page > 1) setPage(page - 1)
      else result.retry()
    } catch {
      setError(true)
    } finally {
      setRemoving(null)
    }
  }

  return (
    <Modal title="Sách yêu thích" onClose={onClose}>
      {error && <Notice tone="error">Không thể xóa sách. Vui lòng thử lại.</Notice>}
      {result.error && <Status state="error" message="Không thể tải dữ liệu." onRetry={result.retry} />}
      <FadingList data={data} error={result.error} loadingMessage="Đang tải…">
        {(data: Page<Favorite>): ReactNode => (
          <>
            {!data.content.length && <Status state="empty" message="Bạn chưa có sách yêu thích." />}
            {data.content.map((item: Favorite): ReactNode => (
              <div className="cart-line" key={item.id}>
                <Link to={ROUTES.book(item.id)} onClick={onClose}>{item.title}</Link>
                <div className="cart-line-controls">
                  <strong>{formatPrice(item.price)}</strong>
                  <Button variant="outline" disabled={removing !== null} loading={removing === item.id}
                    onClick={(): void => { void remove(item.id) }}>Xóa</Button>
                </div>
              </div>
            ))}
            <Pagination page={page} pageCount={data.totalPages} onChange={setPage} />
          </>
        )}
      </FadingList>
    </Modal>
  )
}

export function ShoppingPanel({ panel, note, onNoteChange, onCountChange, onClose }: ShoppingPanelProps): ReactNode {
  const load = useCallback((signal: AbortSignal): ReturnType<typeof getCart> | Promise<null> =>
    panel === 'cart' ? getCart(signal) : Promise.resolve(null), [panel])
  const result = useRequest(load)
  useEffect((): void => {
    if (result.data) onCountChange(result.data.totalQuantity)
  }, [result.data, onCountChange])

  if (panel === 'favorites') return <FavoritesPanel onClose={onClose} />
  return (
    <Modal title="Giỏ hàng" className="cart-dialog" onClose={onClose}>
      {result.error && <Status state="error" message="Không thể tải giỏ hàng." onRetry={result.retry} />}
      {!result.data && !result.error && <Status state="loading" message="Đang tải giỏ hàng…" />}
      {result.data && (
        <CartSummary initial={result.data} note={note} onCountChange={onCountChange}
          onNoteChange={onNoteChange} onClose={onClose} />
      )}
    </Modal>
  )
}
