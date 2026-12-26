import axios from 'axios'
import { z } from 'zod'
import { apiClient, getData } from '../../../../services/apiClient'
import { ENDPOINTS } from '../../../../services/endpoints'

const count = z.number().int().nonnegative()
const itemSchema = z.object({
  id: z.number().int(),
  isbn: z.string().nullable(),
  title: z.string(),
  author: z.string(),
  stock: count,
  lowStockThreshold: count,
  price: z.number().nonnegative(),
  listPrice: z.number().nonnegative().nullable(),
  level: z.enum(['OK', 'LOW', 'OUT']),
  status: z.string(),
})

const summarySchema = z.object({
  totalTitles: count,
  totalUnits: count,
  lowStock: count,
  outOfStock: count,
})

const pageSchema = z.object({
  content: z.array(itemSchema),
  totalPages: count,
  totalElements: count,
})

export type InventoryItem = z.infer<typeof itemSchema>
export type InventoryPageData = z.infer<typeof pageSchema>

export async function getSummary(signal: AbortSignal): Promise<z.infer<typeof summarySchema>> {
  return summarySchema.parse(await getData<unknown>(ENDPOINTS.ADMIN.INVENTORY_SUMMARY, signal))
}

export async function getInventory(query: string, signal: AbortSignal): Promise<InventoryPageData> {
  return pageSchema.parse(await getData<unknown>(ENDPOINTS.ADMIN.INVENTORY + '?' + query, signal))
}

export async function findByIsbn(isbn: string, signal: AbortSignal): Promise<InventoryPageData> {
  const item = itemSchema.parse(await getData<unknown>(ENDPOINTS.ADMIN.INVENTORY_ISBN(isbn), signal))
  return { content: [item], totalElements: 1, totalPages: 1 }
}

interface InventoryUpdate {
  stock?: number
  adjustment?: number
  price?: number
  listPrice?: number
  lowStockThreshold?: number
}

export async function updateInventory(id: number, values: InventoryUpdate): Promise<void> {
  const { data } = await apiClient.patch<{ success: boolean; data: unknown }>(ENDPOINTS.ADMIN.INVENTORY_ITEM(id), values)
  if (!data.success) throw new Error('Không thể cập nhật tồn kho')
  itemSchema.parse(data.data)
}

export function inventoryError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    if (status === 403) return 'Bạn không có quyền cập nhật tồn kho.'
    if (status === 404) return 'Sách không còn tồn tại. Vui lòng tải lại danh sách.'
    if (status === 400) return 'Vui lòng kiểm tra số lượng và giá sách. Tồn kho có thể đã thay đổi.'
  }
  return 'Chưa xác nhận được kết quả. Hãy kiểm tra lại tồn kho trước khi gửi lại.'
}
