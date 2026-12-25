import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import type { ReactNode } from 'react'

// Adapted from https://ui.shadcn.com/docs/components/base/radio-group
interface RadioGroupProps {
  labelledBy: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
  className?: string
}

export function RadioGroup({ labelledBy, value, onChange, children, className }: RadioGroupProps): ReactNode {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      aria-labelledby={labelledBy}
      className={className}
      value={value}
      onValueChange={onChange}
    >
      {children}
    </RadioGroupPrimitive>
  )
}

interface RadioGroupItemProps {
  value: string
  icon?: ReactNode
  children: ReactNode
  disabled?: boolean
}

export function RadioGroupItem({ value, children, disabled, icon }: RadioGroupItemProps): ReactNode {
  return (
    <RadioPrimitive.Root data-slot="radio-group-item" value={value} disabled={disabled}>
      <span className="radio-icon" aria-hidden="true">
        {icon}
        <RadioPrimitive.Indicator data-slot="radio-group-indicator" />
      </span>
      {children}
    </RadioPrimitive.Root>
  )
}
