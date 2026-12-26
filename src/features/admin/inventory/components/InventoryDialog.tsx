import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement, ReactNode } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { ControllerFieldState, ControllerRenderProps } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Notice } from '../../../../components/ui/Feedback'
import { Input, Select } from '../../../../components/ui/Fields'
import { Modal } from '../../../../components/ui/Surfaces'
import { inventorySchema, nextStock } from '../schemas/inventorySchema'
import type { InventoryValues } from '../schemas/inventorySchema'
import { inventoryError, updateInventory } from '../services/inventoryService'
import type { InventoryItem } from '../services/inventoryService'

interface Props {
  item: InventoryItem
  onClose: () => void
  onSaved: () => void
}

interface FieldProps {
  field: ControllerRenderProps<InventoryValues>
  fieldState: ControllerFieldState
}

const modes = [
  { value: 'set', label: 'Đặt số tồn mới' },
  { value: 'in', label: 'Nhập kho' },
  { value: 'out', label: 'Xuất kho' },
]

export function InventoryDialog({ item, onClose, onSaved }: Props): ReactNode {
  const { control, handleSubmit, setValue, setError, formState: { errors, isSubmitting, isDirty } } =
    useForm<InventoryValues>({
      resolver: zodResolver(inventorySchema(item)),
      defaultValues: {
        mode: 'set',
        quantity: String(item.stock),
        price: String(item.price),
        listPrice: String(item.listPrice ?? ''),
        lowStockThreshold: String(item.lowStockThreshold),
      },
    })

  const mode = useWatch({ control, name: 'mode' })
  const quantity = useWatch({ control, name: 'quantity' })
  const stock = nextStock(item.stock, { mode, quantity })

  async function submit(form: InventoryValues): Promise<void> {
    const next = nextStock(item.stock, form)
    const changes = {
      stock: form.mode === 'set' && next !== item.stock ? next : undefined,
      adjustment: form.mode !== 'set' ? next - item.stock : undefined,
      lowStockThreshold: Number(form.lowStockThreshold) !== item.lowStockThreshold ? Number(form.lowStockThreshold) : undefined,
      price: Number(form.price) !== item.price ? Number(form.price) : undefined,
      listPrice: form.listPrice && Number(form.listPrice) !== item.listPrice ? Number(form.listPrice) : undefined,
    }
    if (Object.values(changes).every((value: number | undefined): boolean => value === undefined)) {
      setError('root', { message: 'Chưa có thay đổi để lưu.' })
      return
    }
    try {
      await updateInventory(item.id, changes)
      onSaved()
    } catch (error: unknown) {
      setError('root', { message: inventoryError(error) })
    }
  }

  function input(name: keyof InventoryValues, label: string): ReactNode {
    return (
      <Controller control={control} name={name}
        render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id={'inventory-' + name} label={label} required={name !== 'listPrice'} disabled={isSubmitting}
            value={field.value} onChange={field.onChange} error={fieldState.error?.message}
            inputMode={name === 'price' || name === 'listPrice' ? 'decimal' : 'numeric'} />
        )} />
    )
  }

  return (
    <Modal title="Cập nhật tồn kho" onClose={(): void => { if (!isSubmitting) onClose() }}>
      <form className="inventory-form" onSubmit={handleSubmit(submit)} noValidate>
        <p><strong>{item.title}</strong> · Tồn hiện tại {item.stock} cuốn</p>
        <Controller control={control} name="mode" render={({ field }: FieldProps): ReactElement => (
          <Select id="inventory-mode" label="Thao tác" options={modes} value={field.value} disabled={isSubmitting}
            onChange={(value: string): void => {
              field.onChange(value)
              setValue('quantity', value === 'set' ? String(item.stock) : '', { shouldDirty: true })
            }} />
        )} />
        {input('quantity', mode === 'set' ? 'Số tồn mới' : 'Số lượng')}
        {quantity && Number.isInteger(stock) && stock >= 0 && <p>Tồn dự kiến <strong>{stock} cuốn</strong></p>}
        {input('lowStockThreshold', 'Ngưỡng sắp hết hàng')}
        {input('price', 'Giá bán (₫)')}
        {input('listPrice', 'Giá bìa (₫)')}
        {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
        <div className="actions">
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>Hủy</Button>
          <Button type="submit" disabled={!isDirty} loading={isSubmitting}>Lưu thay đổi</Button>
        </div>
      </form>
    </Modal>
  )
}
