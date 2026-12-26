import type { ReactNode } from 'react'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import type { RootState } from '../../app/store'
import { ROUTES } from '../../constants/routes'
import { AdminPage } from '../../pages/admin/AdminPage'

export function AdminRoutes(): ReactNode {
  const user = useSelector((state: RootState) => state.auth.user)
  if (!user) return <Navigate to={ROUTES.LOGIN} state={{ from: ROUTES.ADMIN }} replace />
  if (user.role !== 'ADMIN') return <Navigate to={ROUTES.HOME} replace />
  return <AdminPage />
}
