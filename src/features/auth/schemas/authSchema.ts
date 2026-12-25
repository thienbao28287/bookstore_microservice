import { z } from 'zod'

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Vui lòng nhập email hoặc số điện thoại'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})

export const registerSchema = z.object({
  email: z.string().trim()
    .min(1, 'Vui lòng nhập email')
    .max(254, 'Email tối đa 254 ký tự')
    .email('Email không đúng định dạng'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).{8,72}$/, 'Mật khẩu cần 8–72 ký tự, gồm chữ và số'),
  confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu'),
}).refine((values: { password: string; confirmPassword: string }): boolean =>
  values.password === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Mật khẩu xác nhận không khớp',
})

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
