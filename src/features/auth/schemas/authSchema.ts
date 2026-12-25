import { z } from 'zod'

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Vui lòng nhập email hoặc số điện thoại'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})

const email = z.string().trim()
  .min(1, 'Vui lòng nhập email')
  .max(254, 'Email tối đa 254 ký tự')
  .email('Email không đúng định dạng')

const passwordFields = {
  password: z.string().min(1, 'Vui lòng nhập mật khẩu')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).{8,72}$/, 'Mật khẩu cần 8–72 ký tự, gồm chữ và số'),
  confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu'),
}

function passwordsMatch(values: { password: string; confirmPassword: string }): boolean {
  return values.password === values.confirmPassword
}

const mismatch = {
  path: ['confirmPassword'],
  message: 'Mật khẩu xác nhận không khớp',
}

export const registerSchema = z.object({ email, ...passwordFields }).refine(passwordsMatch, mismatch)
export const forgotPasswordSchema = z.object({ email })
export const changePasswordSchema = z.object({
  verification: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
  ...passwordFields,
}).refine(passwordsMatch, mismatch)
export const resetPasswordSchema = z.object({
  verification: z.string().trim().regex(/^\d{6}$/, 'Mã OTP phải gồm 6 chữ số'),
  ...passwordFields,
}).refine(passwordsMatch, mismatch)

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>
export type PasswordValues = z.infer<typeof changePasswordSchema>
