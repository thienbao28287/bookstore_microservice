import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { ControllerFieldState, ControllerRenderProps } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Fields'
import { Notice } from '../../../../components/ui/Feedback'
import { ROUTES } from '../../../../constants/routes'
import { changePasswordSchema, resetPasswordSchema } from '../schemas/authSchema'
import type { PasswordValues } from '../schemas/authSchema'
import { changePassword, passwordError, resetPassword } from '../services/authService'

interface FieldProps {
  field: ControllerRenderProps<PasswordValues>
  fieldState: ControllerFieldState
}

interface PasswordFormProps {
  email?: string
  onBack?: () => void
}

export function PasswordForm({ email, onBack }: PasswordFormProps): ReactNode {
  const navigate = useNavigate()
  const location = useLocation()
  const [saved, setSaved] = useState(false)
  const { control, reset, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<PasswordValues>({
    resolver: zodResolver(email ? resetPasswordSchema : changePasswordSchema),
    defaultValues: { verification: '', password: '', confirmPassword: '' },
  })

  async function submit(values: PasswordValues): Promise<void> {
    try {
      if (email) {
        await resetPassword(email, values.verification, values.password)
        navigate(ROUTES.LOGIN, { replace: true, state: { from: location.state?.from, passwordReset: true } })
        return
      }
      await changePassword(values.verification, values.password)
      reset()
      setSaved(true)
    } catch (error: unknown) {
      setError('root', { message: passwordError(error, email ? 'reset' : 'change') })
    }
  }

  return (
    <form className={email ? 'book-options' : 'profile-form'} onSubmit={handleSubmit(submit)}
      onChange={(): void => setSaved(false)} noValidate>
      {email ? (
        <>
          <h1>Đặt lại mật khẩu</h1>
          <Notice>Nếu email {email} đã đăng ký, bạn sẽ nhận được mã OTP 6 chữ số.</Notice>
        </>
      ) : <h2>Đổi mật khẩu</h2>}
      <Controller name="verification" control={control}
        render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id={email ? 'otp' : 'current-password'} label={email ? 'Mã OTP' : 'Mật khẩu hiện tại'}
            type={email ? 'text' : 'password'} autoComplete={email ? 'one-time-code' : 'current-password'}
            inputMode={email ? 'numeric' : undefined} required disabled={isSubmitting}
            value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
        )}
      />
      <Controller name="password" control={control}
        render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id="new-password" label="Mật khẩu mới" type="password" autoComplete="new-password"
            required disabled={isSubmitting} value={field.value} onChange={field.onChange}
            error={fieldState.error?.message} />
        )}
      />
      <Controller name="confirmPassword" control={control}
        render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id="confirm-new-password" label="Xác nhận mật khẩu mới" type="password"
            autoComplete="new-password" required disabled={isSubmitting}
            value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
        )}
      />
      {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
      {saved && <Notice tone="success">Đã đổi mật khẩu thành công.</Notice>}
      <div className="actions">
        {onBack && <Button variant="outline" disabled={isSubmitting} onClick={onBack}>Đổi email hoặc gửi lại mã</Button>}
        <Button type="submit" loading={isSubmitting}>{email ? 'Đặt lại mật khẩu' : 'Đổi mật khẩu'}</Button>
      </div>
    </form>
  )
}
