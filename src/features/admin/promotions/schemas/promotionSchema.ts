import { z } from 'zod'
import type { Promotion, PromotionRequest } from '../services/promotionService'

const money = z.string().trim().refine((value: string): boolean =>
  !value || (/^\d+(\.\d+)?$/.test(value) && Number.isFinite(Number(value))), 'Nhập số tiền không âm.')
const date = z.string().refine((value: string): boolean => Number.isFinite(Date.parse(value)), 'Chọn ngày và giờ.')

const fields = z.object({
  code: z.string().trim().regex(/^[A-Za-z0-9_-]{3,40}$/, 'Mã gồm 3–40 ký tự chữ, số, dấu - hoặc _.'),
  name: z.string().trim().min(1, 'Nhập tên chương trình.').max(160, 'Tên tối đa 160 ký tự.'),
  discountType: z.enum(['percent', 'fixed']),
  amount: money.refine((value: string): boolean => Number(value) > 0, 'Mức giảm phải lớn hơn 0.'),
  maxDiscount: money,
  minOrder: money,
  usageLimit: z.string().trim().refine((value: string): boolean =>
    !value || (/^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 2147483647), 'Nhập số lượt nguyên dương hợp lệ.'),
  startsAt: date,
  endsAt: date,
  active: z.boolean(),
})

export type PromotionValues = z.infer<typeof fields>

export const promotionSchema = fields.refine((values: PromotionValues): boolean => values.discountType === 'fixed' || Number(values.amount) <= 100,
  { path: ['amount'], message: 'Mức giảm tối đa 100%.' })
  .refine((values: PromotionValues): boolean => Date.parse(values.endsAt) > Date.parse(values.startsAt),
    { path: ['endsAt'], message: 'Thời điểm kết thúc phải sau khi bắt đầu.' })

function localTime(instant: string): string {
  const date = new Date(instant)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export function promotionDefaults(item?: Promotion): PromotionValues {
  return {
    code: item?.code ?? '',
    name: item?.name ?? '',
    discountType: item?.discountType ?? 'percent',
    amount: String(item?.amount ?? ''),
    maxDiscount: String(item?.maxDiscount ?? ''),
    minOrder: String(item?.minOrder ?? ''),
    usageLimit: String(item?.usageLimit ?? ''),
    startsAt: item ? localTime(item.startsAt) : '',
    endsAt: item ? localTime(item.endsAt) : '',
    active: item?.active ?? true,
  }
}

export function promotionPayload(values: PromotionValues, item?: Promotion): PromotionRequest {
  return {
    ...values,
    code: values.code.toUpperCase(),
    amount: Number(values.amount),
    maxDiscount: values.discountType === 'percent' && values.maxDiscount ? Number(values.maxDiscount) : null,
    minOrder: Number(values.minOrder),
    usageLimit: values.usageLimit ? Number(values.usageLimit) : null,
    startsAt: item && values.startsAt === localTime(item.startsAt) ? item.startsAt : new Date(values.startsAt).toISOString(),
    endsAt: item && values.endsAt === localTime(item.endsAt) ? item.endsAt : new Date(values.endsAt).toISOString(),
  }
}
