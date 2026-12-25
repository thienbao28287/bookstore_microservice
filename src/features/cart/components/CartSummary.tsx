import type { ReactNode } from 'react'
import { Quantity } from '../../../components/ui/Controls'
import { formatPrice } from '../../../utils/formatPrice'

export interface CartItem {
  id: number
  description: string
  quantity: number
  unitPrice: number
  stock?: number
}

interface CartLineProps {
  item: CartItem
  onChange: (quantity: number) => void
  onRemove: () => void
}

export function CartLine({ item, onChange, onRemove }: CartLineProps): ReactNode {
  return (
    <div className="cart-line">
      <p>{item.description}</p>
      <div className="cart-line-controls">
        <Quantity value={item.quantity} max={item.stock} onChange={onChange} />
        <strong>{formatPrice(item.unitPrice * item.quantity)}</strong>
        <button type="button" className="remove-line" aria-label={'Remove ' + item.description} onClick={onRemove}>
          Remove
        </button>
      </div>
    </div>
  )
}

interface OrderSummaryProps {
  subtotal: number
  shippingFee: number
  discount: number
  total: number
}

export function OrderSummary({ subtotal, shippingFee, discount, total }: OrderSummaryProps): ReactNode {
  return (
    <dl className="order-summary">
      <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
      <div><dt>Shipping</dt><dd>{formatPrice(shippingFee)}</dd></div>
      {discount > 0 && <div><dt>Discount</dt><dd>−{formatPrice(discount)}</dd></div>}
      <div className="order-total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
    </dl>
  )
}
