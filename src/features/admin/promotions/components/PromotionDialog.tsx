import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { ControllerFieldState, ControllerRenderProps } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Checkbox } from '../../../../components/ui/Checkbox'
import { Notice } from '../../../../components/ui/Feedback'
import { Input, Select } from '../../../../components/ui/Fields'
import { Modal } from '../../../../components/ui/Surfaces'
import { promotionDefaults, promotionPayload, promotionSchema } from '../schemas/promotionSchema'
import type { PromotionValues } from '../schemas/promotionSchema'
import { deletePromotion, promotionError, savePromotion } from '../services/promotionService'
import type { Promotion } from '../services/promotionService'

interface Props {
  onClose: () => void
  onSaved: (message: string) => void
}

type TextField = 'code' | 'name' | 'amount' | 'minOrder' | 'maxDiscount' | 'usageLimit'
const types = [{ value: 'percent', label: 'Theo phần trăm' }, { value: 'fixed', label: 'Số tiền cố định' }]

export function PromotionForm({ item, onClose, onSaved }: Props & { item?: Promotion }): ReactNode {
  const { control, register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<PromotionValues>({ resolver: zodResolver(promotionSchema), defaultValues: promotionDefaults(item) })
  const percent = useWatch({ control, name: 'discountType' }) === 'percent'
  const used = Boolean(item?.usedCount)

  async function submit(values: PromotionValues): Promise<void> {
    try {
      await savePromotion(promotionPayload(values, item), item?.id)
      onSaved(item ? 'Đã cập nhật khuyến mãi.' : 'Đã thêm khuyến mãi.')
    } catch (error: unknown) {
      setError('root', { message: promotionError(error) })
    }
  }

  function input(name: TextField, label: string): ReactNode {
    const text = name === 'code' || name === 'name'
    return (
      <Controller control={control} name={name} render={({ field, fieldState }: {
        field: ControllerRenderProps<PromotionValues, TextField>
        fieldState: ControllerFieldState
      }): ReactElement => (
        <Input id={'promotion-' + name} label={label} value={field.value} onChange={field.onChange}
          required={text || name === 'amount'} disabled={isSubmitting || (name === 'code' && used)}
          inputMode={text ? undefined : name === 'usageLimit' ? 'numeric' : 'decimal'} error={fieldState.error?.message} />
      )} />
    )
  }

  function date(name: 'startsAt' | 'endsAt', label: string): ReactNode {
    return (
      <div className="promotion-date">
        <label htmlFor={name}>{label}</label>
        <input id={name} className="field-control" type="datetime-local" required disabled={isSubmitting}
          aria-invalid={Boolean(errors[name])} {...register(name)} />
        {errors[name] && <p className="field-error" role="alert">{errors[name]?.message}</p>}
      </div>
    )
  }

  return (
    <Modal title={item ? 'Sửa khuyến mãi' : 'Thêm khuyến mãi'} className="admin-promotion-dialog"
      onClose={(): void => { if (!isSubmitting) onClose() }}>
      <form className="admin-promotion-form" onSubmit={handleSubmit(submit)} noValidate>
        {input('code', 'Mã khuyến mãi')}
        {input('name', 'Tên chương trình')}
        {used && <Notice>Không thể đổi mã đã được sử dụng trong đơn hàng.</Notice>}
        <Controller control={control} name="discountType" render={({ field }: {
          field: ControllerRenderProps<PromotionValues, 'discountType'>
        }): ReactElement => (
          <Select id="promotion-discountType" label="Loại giảm giá" options={types} value={field.value}
            disabled={isSubmitting} onChange={field.onChange} />
        )} />
        {input('amount', percent ? 'Mức giảm (%)' : 'Mức giảm (₫)')}
        {input('minOrder', 'Đơn tối thiểu (₫)')}
        {percent && input('maxDiscount', 'Giảm tối đa (₫)')}
        {input('usageLimit', 'Giới hạn lượt dùng')}
        <Controller control={control} name="active" render={({ field }: {
          field: ControllerRenderProps<PromotionValues, 'active'>
        }): ReactElement => (
          <Checkbox id="promotion-active" label="Bật khuyến mãi" checked={field.value}
            onChange={field.onChange} disabled={isSubmitting} />
        )} />
        <small>Để trống các giới hạn nếu không áp dụng.</small>
        {date('startsAt', 'Bắt đầu')}
        {date('endsAt', 'Kết thúc')}
        {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
        <div className="actions">
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>Hủy</Button>
          <Button type="submit" loading={isSubmitting}>{item ? 'Lưu thay đổi' : 'Thêm khuyến mãi'}</Button>
        </div>
      </form>
    </Modal>
  )
}

export function DeletePromotion({ item, onClose, onSaved }: Props & { item: Promotion }): ReactNode {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const used = item.usedCount > 0

  async function confirm(): Promise<void> {
    if (pending) return
    setPending(true)
    try {
      const deleted = await deletePromotion(item.id)
      onSaved(deleted ? 'Đã xóa khuyến mãi.' : 'Mã đã được sử dụng nên hệ thống chỉ tắt khuyến mãi.')
    } catch (cause: unknown) {
      setError(promotionError(cause))
      setPending(false)
    }
  }

  return (
    <Modal title={used ? 'Tắt khuyến mãi' : 'Xóa khuyến mãi'} onClose={(): void => { if (!pending) onClose() }}>
      <div className="admin-delete">
        <p>{used ? 'Mã đã được sử dụng. Bạn muốn tắt mã ' : 'Bạn muốn xóa mã '}<strong>{item.code}</strong>?</p>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="actions">
          <Button variant="outline" onClick={onClose} disabled={pending}>Hủy</Button>
          <Button loading={pending} onClick={confirm}>{used ? 'Xác nhận tắt' : 'Xác nhận xóa'}</Button>
        </div>
      </div>
    </Modal>
  )
}
