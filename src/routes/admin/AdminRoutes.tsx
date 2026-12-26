import type { ReactNode } from 'react'
import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { RootState } from '../../app/store'
import { ROUTES } from '../../constants/routes'

export function AdminRoutes(): ReactNode {
  const user = useSelector((state: RootState) => state.auth.user)
  const { pathname } = useLocation()
  if (!user) return <Navigate to={ROUTES.LOGIN} state={{ from: pathname }} replace />
  if (user.role !== 'ADMIN') return <Navigate to={ROUTES.HOME} replace />
  return <Outlet />
}
