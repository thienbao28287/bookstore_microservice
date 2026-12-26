import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import logo from '../../assets/images/badun-logo.webp'
import bookstore from '../../assets/images/bookstore.webp'
import { ROUTES } from '../../constants/routes'
import { LoginForm } from '../../features/client/auth/components/LoginForm'
import { RegisterForm } from '../../features/client/auth/components/RegisterForm'
import { ForgotPasswordForm } from '../../features/client/auth/components/ForgotPasswordForm'

export function AuthPage(): ReactNode {
  const [params] = useSearchParams()
  const mode = params.get('mode')

  return (
    <main className="hero-layout auth-layout">
      <div className="store-body book-options">
        <Link className="store-brand" to={ROUTES.HOME}>
          <img src={logo} alt="BaDun" width={112} height={112} />
        </Link>
        {mode === 'register' && <RegisterForm />}
        {mode === 'forgot' && <ForgotPasswordForm />}
        {mode !== 'register' && mode !== 'forgot' && <LoginForm />}
      </div>
      <img className="hero-image" src={bookstore} alt="" />
    </main>
  )
}
