import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { ControllerFieldState, ControllerRenderProps } from 'react-hook-form'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Fields'
import { Notice } from '../../../../components/ui/Feedback'
import { ROUTES } from '../../../../constants/routes'
import { forgotPasswordSchema } from '../schemas/authSchema'
import type { ForgotPasswordValues } from '../schemas/authSchema'
import { passwordError, requestPasswordReset } from '../services/authService'
import { PasswordForm } from './PasswordForm'

interface FieldProps {
  field: ControllerRenderProps<ForgotPasswordValues>
  fieldState: ControllerFieldState
}

export function ForgotPasswordForm(): ReactNode {
  const location = useLocation()
  const [email, setEmail] = useState('')
  const { control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  async function submit(values: ForgotPasswordValues): Promise<void> {
    try {
      await requestPasswordReset(values.email)
      setEmail(values.email)
    } catch (error: unknown) {
      setError('root', { message: passwordError(error, 'request') })
    }
  }

  if (email) {
    return <PasswordForm email={email} onBack={(): void => setEmail('')} />
  }

  return (
    <form className="book-options" onSubmit={handleSubmit(submit)} noValidate>
      <h1>Quên mật khẩu</h1>
      <Controller name="email" control={control}
        render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id="recovery-email" label="Email" type="email" autoComplete="email" required
            value={field.value} onChange={field.onChange} error={fieldState.error?.message}
            disabled={isSubmitting} />
        )}
      />
      {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
      <div className="actions">
        <Button type="submit" loading={isSubmitting}>Gửi mã OTP</Button>
      </div>
      <p className="auth-login-link">
        <Link to={ROUTES.LOGIN} state={{ from: location.state?.from }}>Quay lại đăng nhập</Link>
      </p>
    </form>
  )
}
