import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import logo from '../assets/images/badun-logo.webp'
import bookstore from '../assets/images/bookstore.webp'
import { ROUTES } from '../constants/routes'
import { LoginForm } from '../features/auth/components/LoginForm'
import { RegisterForm } from '../features/auth/components/RegisterForm'

export function AuthPage(): ReactNode {
  const [params] = useSearchParams()
  const registering = params.get('mode') === 'register'

  return (
    <main className="hero-layout auth-layout">
      <div className="store-body book-options">
        <Link className="store-brand" to={ROUTES.HOME}>
          <img src={logo} alt="BaDun" width={112} height={112} />
        </Link>
        {registering ? <RegisterForm /> : <LoginForm />}
      </div>
      <img className="hero-image" src={bookstore} alt="" />
    </main>
  )
}
