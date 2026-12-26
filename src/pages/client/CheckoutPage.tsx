import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../../assets/images/badun-logo.webp'
import { Status } from '../../components/ui/Feedback'
import { ROUTES } from '../../constants/routes'
import { CheckoutForm } from '../../features/client/checkout/components/CheckoutForm'
import { getProfile } from '../../features/client/profile/services/profileService'
import { useRequest } from '../../hooks/useRequest'

export function CheckoutPage(): ReactNode {
  const location = useLocation()
  const navigate = useNavigate()
  const profile = useRequest(getProfile)
  const from: unknown = location.state?.from
  const destination = typeof from === 'string' && /^\/(?:books\/\d+|\?.*)?$/.test(from) ? from : ROUTES.HOME
  const note = typeof location.state?.note === 'string' ? location.state.note : ''

  function returnToCart(currentNote: string): void {
    navigate(destination, { replace: true, state: { openCart: true, note: currentNote } })
  }

  return (
    <main className="checkout">
      <Link className="checkout-brand" to={ROUTES.HOME}>
        <img src={logo} alt="BaDun" width={112} height={112} />
      </Link>
      {profile.error && <Status state="error" message="Không thể tải thông tin tài khoản." onRetry={profile.retry} />}
      {!profile.data && !profile.error && <Status state="loading" message="Đang tải thông tin mua hàng…" />}
      {profile.data && <CheckoutForm profile={profile.data} note={note} onBack={returnToCart} />}
    </main>
  )
}
