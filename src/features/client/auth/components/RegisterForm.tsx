import type { ReactElement, ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { ControllerFieldState, ControllerRenderProps } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Fields'
import { Notice } from '../../../../components/ui/Feedback'
import { ROUTES } from '../../../../constants/routes'
import { registerSchema } from '../schemas/authSchema'
import type { RegisterValues } from '../schemas/authSchema'
import { authError, registerAccount } from '../services/authService'

interface FieldProps {
  field: ControllerRenderProps<RegisterValues>
  fieldState: ControllerFieldState
}

export function RegisterForm(): ReactNode {
  const navigate = useNavigate()
  const { control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  })

  async function submit(values: RegisterValues): Promise<void> {
    try {
      await registerAccount(values)
      navigate(ROUTES.LOGIN, { replace: true, state: 'registered' })
    } catch (error: unknown) {
      setError('root', { message: authError(error) })
    }
  }

  return (
    <form className="book-options" onSubmit={handleSubmit(submit)} noValidate>
      <h1>Đăng ký</h1>
      <Controller name="email" control={control}
        render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id="email" label="Email" type="email" required
            value={field.value} onChange={field.onChange} error={fieldState.error?.message}
            disabled={isSubmitting} />
        )}
      />
      <Controller name="password" control={control}
        render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id="password" label="Mật khẩu" type="password" required
            value={field.value} onChange={field.onChange} error={fieldState.error?.message}
            disabled={isSubmitting} />
        )}
      />
      <Controller name="confirmPassword" control={control}
        render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id="confirm-password" label="Xác nhận mật khẩu" type="password" required
            value={field.value} onChange={field.onChange} error={fieldState.error?.message}
            disabled={isSubmitting} />
        )}
      />
      <p className="auth-login-link">Đã có tài khoản? <Link to={ROUTES.LOGIN}>Đăng nhập</Link></p>
      {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
      <div className="actions">
        <Button type="submit" loading={isSubmitting}>Đăng ký</Button>
      </div>
    </form>
  )
}
