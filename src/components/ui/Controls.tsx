import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMinus } from '@fortawesome/free-solid-svg-icons'
import { faPlus } from '../../assets/icons'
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
      <button type="button" aria-label="Giảm số lượng" disabled={disabled || value <= 1}
        onClick={(): void => onChange(value - 1)}><FontAwesomeIcon icon={faMinus} /></button>
      <output aria-label="Số lượng">{value}</output>
      <button type="button" aria-label="Tăng số lượng" disabled={disabled || (max !== undefined && value >= max)}
        onClick={(): void => onChange(value + 1)}><FontAwesomeIcon icon={faPlus} /></button>
    </div>
  )
}
