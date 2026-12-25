import type { ReactNode } from 'react'
export { Pagination } from './Pagination'

interface QuantityProps {
  value: number
  onChange: (value: number) => void
  max?: number
  disabled?: boolean
}

export function Quantity({ value, onChange, max, disabled }: QuantityProps): ReactNode {
  return (
    <div className="stepper">
      <button type="button" aria-label="Decrease quantity" disabled={disabled || value <= 1}
        onClick={(): void => onChange(value - 1)}>−</button>
      <output aria-label="Quantity">{value}</output>
      <button type="button" aria-label="Increase quantity" disabled={disabled || (max !== undefined && value >= max)}
        onClick={(): void => onChange(value + 1)}>+</button>
    </div>
  )
}
