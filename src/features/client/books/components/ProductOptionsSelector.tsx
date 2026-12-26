import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBook } from '@fortawesome/free-solid-svg-icons'
import type { ReactNode } from 'react'
import { RadioGroup, RadioGroupItem } from '../../../../components/ui/RadioGroup'
import { formatPrice } from '../../../../utils/formatPrice'

export interface ProductOption {
  name: string
  price: number
  disabled?: boolean
}

interface ProductOptionsSelectorProps {
  labelledBy: string
  options: ProductOption[]
  value: string
  onChange: (value: string) => void
}

export function ProductOptionsSelector({ labelledBy, options, value, onChange }: ProductOptionsSelectorProps): ReactNode {
  return (
    <RadioGroup className="edition-grid" labelledBy={labelledBy} value={value} onChange={onChange}>
      {options.map((option: ProductOption): ReactNode => (
        <RadioGroupItem key={option.name} value={option.name} disabled={option.disabled}
          icon={<FontAwesomeIcon icon={faBook} className="edition-icon" />}>
          <span>{option.name}</span>
          <small>{formatPrice(option.price)}</small>
        </RadioGroupItem>
      ))}
    </RadioGroup>
  )
}
