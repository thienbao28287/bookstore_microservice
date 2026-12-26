import { z } from 'zod'

export const checkoutSchema = z.object({
  recipientName: z.string().trim().min(1, 'Vui lòng nhập họ và tên').max(120, 'Họ tên tối đa 120 ký tự'),
  recipientPhone: z.string().trim().transform((phone: string): string =>
    phone.replace(/[\s.-]/g, '').replace(/^\+84/, '0')
  ).pipe(z.string().regex(/^0\d{9}$/, 'Sai định dạng')),
  shippingAddress: z.string().trim()
    .min(10, 'Địa chỉ cần ít nhất 10 ký tự').max(500, 'Địa chỉ tối đa 500 ký tự'),
  note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự'),
})

export const promotionSchema = z.string().trim().max(40, 'Mã giảm giá tối đa 40 ký tự')
export type CheckoutValues = z.infer<typeof checkoutSchema>
