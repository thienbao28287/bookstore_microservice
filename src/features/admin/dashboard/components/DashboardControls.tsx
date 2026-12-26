import { faCalendarDays } from '@fortawesome/free-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronDown, faUserOutline } from '../../../../assets/icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import type { FocusEvent, KeyboardEvent, ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { AccountMenu } from '../../../../components/layout/AccountMenu'
import { Button } from '../../../../components/ui/Button'
import { Notice } from '../../../../components/ui/Feedback'
import type { DateRange } from '../services/statisticsService'

const date = z.iso.date('Vui lòng chọn ngày.')
const dayMs = 24 * 60 * 60 * 1000
const rangeSchema = z.object({ from: date, to: date })
  .refine(({ from, to }: DateRange): boolean => from <= to, {
    path: ['to'], message: 'Ngày kết thúc phải từ ngày bắt đầu trở đi.',
  })
  .refine(({ from, to }: DateRange): boolean => Date.parse(to) - Date.parse(from) < 366 * dayMs, {
    path: ['to'], message: 'Chỉ thống kê tối đa 366 ngày mỗi lần.',
  })

function displayDate(value: string): string {
  return value.split('-').reverse().join('/')
}

interface ControlsProps {
  range: DateRange | null
  onApply: (range: DateRange) => void
  onLogout: () => Promise<void>
}

export function DashboardControls({ range, onApply, onLogout }: ControlsProps): ReactNode {
  const [open, setOpen] = useState(false)
  const { register, reset, handleSubmit, formState: { errors } } = useForm<DateRange>({
    resolver: zodResolver(rangeSchema),
  })

  function apply(values: DateRange): void {
    onApply(values)
    setOpen(false)
  }

  function toggleRange(): void {
    if (!open) reset({ from: range?.from ?? '', to: range?.to ?? '' })
    setOpen(!open)
  }

  return (
    <div className="admin-controls">
      <div className="admin-range"
        onBlur={(event: FocusEvent<HTMLDivElement>): void => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
        }}
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>): void => {
          if (event.key === 'Escape') {
            setOpen(false)
            event.currentTarget.querySelector('button')?.focus()
          }
        }}>
        <button type="button" className="admin-range-trigger" onClick={toggleRange} aria-expanded={open}>
          <FontAwesomeIcon icon={faCalendarDays} />
          {range ? displayDate(range.from) + ' – ' + displayDate(range.to) : 'Chọn khoảng ngày'}
          <FontAwesomeIcon icon={faChevronDown} />
        </button>
        {open && (
          <form className="card admin-range-form" onSubmit={handleSubmit(apply)} noValidate>
            <label>Từ ngày<input className="field-control" type="date" required {...register('from')} /></label>
            {errors.from && <Notice tone="error">{errors.from.message}</Notice>}
            <label>Đến ngày<input className="field-control" type="date" required {...register('to')} /></label>
            {errors.to && <Notice tone="error">{errors.to.message}</Notice>}
            <div className="actions">
              <Button variant="outline" onClick={toggleRange}>Hủy</Button>
              <Button type="submit">Áp dụng</Button>
            </div>
          </form>
        )}
      </div>
      <AccountMenu icon={<FontAwesomeIcon icon={faUserOutline} />} onLogout={onLogout} />
    </div>
  )
}
