import { faBox, faUser } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Status } from '../components/ui/Feedback'
import { ROUTES } from '../constants/routes'
import { ProfileForm } from '../features/profile/components/ProfileForm'
import { getProfile } from '../features/profile/services/profileService'
import { useRequest } from '../hooks/useRequest'

export function ProfilePage(): ReactNode {
  const profile = useRequest(getProfile)
  return (
    <main className="profile-page">
      <nav className="book-path" aria-label="Đường dẫn">
        <Link to={ROUTES.HOME}>Trang chủ</Link> / Hồ sơ cá nhân
      </nav>
      <h1>Hồ sơ cá nhân</h1>
      <div className="profile-layout">
        <nav className="card profile-menu" aria-label="Tài khoản">
          <Link to={ROUTES.PROFILE} aria-current="page">
            <FontAwesomeIcon icon={faUser} /> Hồ sơ cá nhân
          </Link>
          <Link to={ROUTES.ORDERS}>
            <FontAwesomeIcon icon={faBox} /> Đơn hàng của tôi
          </Link>
        </nav>
        <section className="card profile-panel">
          {profile.error && <Status state="error" message="Không thể tải hồ sơ." onRetry={profile.retry} />}
          {!profile.data && !profile.error && <Status state="loading" message="Đang tải hồ sơ…" />}
          {profile.data && <ProfileForm profile={profile.data} />}
        </section>
      </div>
    </main>
  )
}
