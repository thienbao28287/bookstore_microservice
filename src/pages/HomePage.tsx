import { useState } from 'react'
import type { ReactNode } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import type { RootState } from '../app/store'
import { Button } from '../components/ui/Button'
import { Notice } from '../components/ui/Feedback'
import { ROUTES } from '../constants/routes'
import { logout } from '../features/auth/services/authService'

export function HomePage(): ReactNode {
  const user = useSelector((state: RootState) => state.auth.user)
  const [logoutError, setLogoutError] = useState(false)

  async function handleLogout(): Promise<void> {
    try {
      await logout()
    } catch {
      setLogoutError(true)
    }
  }

  return (
    <main className="store-body">
      <h1>Nhà sách</h1>
      {user ? (
        <div className="actions">
          <p>Xin chào, {user.fullName || user.email}</p>
          <Button variant="outline" onClick={handleLogout}>Đăng xuất</Button>
        </div>
      ) : (
        <div className="actions">
          <Link className="btn" to={ROUTES.LOGIN}>Đăng nhập</Link>
          <Link className="btn btn-outline" to={ROUTES.REGISTER}>Đăng ký</Link>
        </div>
      )}
      {logoutError && (
        <Notice tone="warning">Đã đăng xuất trên trình duyệt. Không thể xác nhận với máy chủ.</Notice>
      )}
    </main>
  )
}
