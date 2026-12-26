import { faBox, faUser } from '../../assets/icons'
import { faKey } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Status } from '../../components/ui/Feedback'
import { ROUTES } from '../../constants/routes'
import { PasswordForm } from '../../features/client/auth/components/PasswordForm'
import { ProfileForm } from '../../features/client/profile/components/ProfileForm'
import { getProfile } from '../../features/client/profile/services/profileService'
import { useRequest } from '../../hooks/useRequest'

function ProfileDetails(): ReactNode {
  const profile = useRequest(getProfile)
  if (profile.error) return <Status state="error" message="Không thể tải hồ sơ." onRetry={profile.retry} />
  if (!profile.data) return <Status state="loading" message="Đang tải hồ sơ…" />
  return <ProfileForm profile={profile.data} />
}

export function ProfilePage(): ReactNode {
  const [params] = useSearchParams()
  const changingPassword = params.get('mode') === 'password'
  return (
    <main className="profile-page">
      <nav className="book-path" aria-label="Đường dẫn">
        <Link to={ROUTES.HOME}>Trang chủ</Link> / Hồ sơ cá nhân
      </nav>
      <h1>Hồ sơ cá nhân</h1>
      <div className="profile-layout">
        <nav className="card profile-menu" aria-label="Tài khoản">
          <Link to={ROUTES.PROFILE} aria-current={changingPassword ? undefined : 'page'}>
            <FontAwesomeIcon icon={faUser} /> Hồ sơ cá nhân
          </Link>
          <Link to={ROUTES.ORDERS}>
            <FontAwesomeIcon icon={faBox} /> Đơn hàng của tôi
          </Link>
          <Link to={ROUTES.CHANGE_PASSWORD} aria-current={changingPassword ? 'page' : undefined}>
            <FontAwesomeIcon icon={faKey} /> Đổi mật khẩu
          </Link>
        </nav>
        <section className="card profile-panel">
          {changingPassword ? <PasswordForm /> : <ProfileDetails />}
        </section>
      </div>
    </main>
  )
}
