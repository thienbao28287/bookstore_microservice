import { z } from 'zod'

export const profileSchema = z.object({
  fullName: z.string().trim().min(1, 'Vui lòng nhập họ và tên').max(120, 'Họ tên tối đa 120 ký tự'),
  email: z.string().trim().min(1, 'Vui lòng nhập email')
    .max(254, 'Email tối đa 254 ký tự').email('Email không đúng định dạng'),
  phone: z.string().trim().transform((phone: string): string => phone.replace(/[\s.-]/g, ''))
    .pipe(z.string().regex(/^$|^(0|\+84)\d{9,10}$/, 'Sai định dạng')),
  address: z.string().trim().max(500, 'Địa chỉ tối đa 500 ký tự'),
})

export type ProfileValues = z.infer<typeof profileSchema>
