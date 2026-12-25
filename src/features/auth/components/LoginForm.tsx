import type { ReactElement, ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { ControllerFieldState, ControllerRenderProps } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Fields'
import { Notice } from '../../../components/ui/Feedback'
import { ROUTES } from '../../../constants/routes'
import { loginSchema } from '../schemas/authSchema'
import type { LoginValues } from '../schemas/authSchema'
import { authError, login } from '../services/authService'

interface FieldProps {
  field: ControllerRenderProps<LoginValues>
  fieldState: ControllerFieldState
}

export function LoginForm(): ReactNode {
  const location = useLocation()
  const { control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  })

  async function submit(values: LoginValues): Promise<void> {
    try {
      await login(values)
    } catch (error: unknown) {
      setError('root', { message: authError(error) })
    }
  }

  return (
    <form className="book-options" onSubmit={handleSubmit(submit)} noValidate>
      <h1>Đăng nhập</h1>
      {location.state === 'expired' && !errors.root && (
        <Notice tone="warning">Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.</Notice>
      )}
      {location.state === 'registered' && !errors.root && (
        <Notice tone="success">Đăng ký thành công. Vui lòng đăng nhập.</Notice>
      )}
      <Controller name="identifier" control={control}
        render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id="identifier" label="Email hoặc số điện thoại" required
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
      <p className="auth-login-link">Chưa có tài khoản? <Link to={ROUTES.REGISTER}>Đăng ký</Link></p>
      {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
      <div className="actions">
        <Button type="submit" loading={isSubmitting}>Đăng nhập</Button>
      </div>
    </form>
  )
}
