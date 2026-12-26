import { faArrowLeft } from '../../../../assets/icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Fields'
import { Notice } from '../../../../components/ui/Feedback'
import { formatPrice } from '../../../../utils/formatPrice'
import { BookCover } from '../../books/components/BookCard'
import { promotionSchema } from '../schemas/checkoutSchema'
import type { OrderItem, OrderPreview } from '../services/checkoutService'

interface OrderReviewProps {
  preview: OrderPreview
  code: string
  busy: boolean
  onApply: (code: string) => void
  onBack: () => void
  error?: string
}

export function OrderReview({ preview, code, busy, onApply, onBack, error }: OrderReviewProps): ReactNode {
  const [draft, setDraft] = useState(code)
  const [validation, setValidation] = useState('')
  const quantity = preview.items.reduce((sum: number, item: OrderItem): number => sum + item.quantity, 0)
  const promotion = preview.promotion

  function apply(): void {
    const result = promotionSchema.safeParse(draft)
    if (!result.success) {
      setValidation(result.error.issues[0].message)
      return
    }
    setValidation('')
    onApply(result.data)
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
      event.preventDefault()
      apply()
    }
  }

  return (
    <section className="checkout-review" aria-busy={busy}>
      <h2>Đơn hàng ({quantity} cuốn)</h2>
      <div className="checkout-items">
        {preview.items.map((item: OrderItem): ReactNode => (
          <div className="checkout-item" key={item.bookId}>
            <div className="checkout-cover">
              <BookCover book={item} />
              <span aria-label={'Số lượng ' + item.quantity}>{item.quantity}</span>
            </div>
            <strong>{item.title}</strong>
            <span>{formatPrice(item.lineTotal)}</span>
          </div>
        ))}
      </div>
      <div className="checkout-promo" onKeyDown={handleKey}>
        <Input id="promotion" label="Mã giảm giá" placeholder="Mã giảm giá" value={draft}
          disabled={busy} error={validation} onChange={(value: string): void => {
            setDraft(value)
            setValidation('')
          }} />
        <Button variant="outline" disabled={busy || (!draft.trim() && !code)} onClick={apply}>
          {code && !draft.trim() ? 'Bỏ mã' : 'Áp dụng'}
        </Button>
      </div>
      {draft.trim() !== code
        ? <small>Vui lòng áp dụng hoặc xóa mã giảm giá trước khi đặt hàng.</small>
        : promotion && <Notice tone={promotion.applied ? 'success' : 'error'}>{promotion.message}</Notice>}
      <dl className="order-summary">
        <div><dt>Tạm tính</dt><dd>{formatPrice(preview.subtotal)}</dd></div>
        <div><dt>Giảm giá</dt><dd>{formatPrice(preview.discount)}</dd></div>
        <div><dt>Phí vận chuyển</dt><dd>{formatPrice(preview.shippingFee)}</dd></div>
        <div className="order-total"><dt>Tổng cộng</dt><dd>{formatPrice(preview.total)}</dd></div>
      </dl>
      {preview.problems.map((problem: string): ReactNode => <Notice key={problem} tone="error">{problem}</Notice>)}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="checkout-actions">
        <button type="button" disabled={busy} onClick={onBack}>
          <FontAwesomeIcon icon={faArrowLeft} /> Quay về giỏ hàng
        </button>
        <Button type="submit" loading={busy}
          disabled={!quantity || !!preview.problems.length || promotion?.applied === false || draft.trim() !== code}>
          Đặt hàng
        </Button>
      </div>
    </section>
  )
}
