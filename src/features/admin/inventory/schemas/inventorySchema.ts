import { z } from 'zod'
import { integer, money } from '../../books/schemas/bookSchema'
import type { InventoryItem } from '../services/inventoryService'

const fields = z.object({
  mode: z.enum(['set', 'in', 'out']),
  quantity: integer,
  lowStockThreshold: integer,
  price: money,
  listPrice: money.or(z.literal('')),
})

export type InventoryValues = z.infer<typeof fields>

export function nextStock(stock: number, values: Pick<InventoryValues, 'mode' | 'quantity'>): number {
  const quantity = Number(values.quantity)
  if (values.mode === 'set') return quantity
  return values.mode === 'in' ? stock + quantity : stock - quantity
}

export function inventorySchema(item: InventoryItem): typeof fields {
  return fields.refine((values: InventoryValues): boolean => nextStock(item.stock, values) >= 0, {
    path: ['quantity'], message: 'Số lượng xuất vượt quá tồn kho hiện tại.',
  }).refine((values: InventoryValues): boolean => nextStock(item.stock, values) <= 2147483647, {
    path: ['quantity'], message: 'Số lượng tồn vượt giới hạn.',
  }).refine((values: InventoryValues): boolean => values.mode === 'set' || Number(values.quantity) > 0, {
    path: ['quantity'], message: 'Nhập số lượng lớn hơn 0.',
  }).refine((values: InventoryValues): boolean => item.listPrice === null || values.listPrice !== '', {
    path: ['listPrice'], message: 'Vui lòng nhập giá bìa.',
  }).refine((values: InventoryValues): boolean => !values.listPrice || Number(values.listPrice) >= Number(values.price), {
    path: ['listPrice'], message: 'Giá bìa phải lớn hơn hoặc bằng giá bán.',
  })
}
