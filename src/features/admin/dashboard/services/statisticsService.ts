import { z } from 'zod'
import { getData } from '../../../../services/apiClient'
import { ENDPOINTS } from '../../../../services/endpoints'

const count = z.number().int().nonnegative()
const reportSchema = z.object({
  from: z.iso.date(),
  to: z.iso.date(),
  revenue: z.number(),
  totalOrders: count,
  booksSold: count,
  newCustomers: count,
  statusCounts: z.record(z.string(), count),
  daily: z.array(z.object({ date: z.iso.date(), revenue: z.number() })),
  topBooks: z.array(z.object({
    bookId: z.number().nullable(),
    title: z.string(),
    quantity: count,
    revenue: z.number(),
  })),
  lowStock: count,
  outOfStock: count,
})

export type Statistics = z.infer<typeof reportSchema>
export interface DateRange {
  from: string
  to: string
}

export async function getStatistics(range: DateRange | null, signal: AbortSignal): Promise<Statistics> {
  const query = range ? '?from=' + range.from + '&to=' + range.to : ''
  const data = await getData<unknown>(ENDPOINTS.ADMIN.STATISTICS + query, signal)
  return reportSchema.parse(data)
}
