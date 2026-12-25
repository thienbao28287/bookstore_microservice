import { Navigate, Route, Routes } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../app/store'
import { setUser } from '../features/auth/slices/authSlice'
import { ROUTES } from '../constants/routes'
import { HomePage } from '../pages/HomePage'
import { AuthPage } from '../pages/AuthPage'
import type { ReactNode } from 'react'

export function AppRoutes(): ReactNode {
  const user = useSelector((state: RootState) => state.auth.user)
  const expired = useSelector((state: RootState) => state.auth.expired)
  const dispatch = useDispatch<AppDispatch>()
  useEffect((): void => {
    if (expired) dispatch(setUser(null))
  }, [expired, dispatch])
  if (expired) return <Navigate to={ROUTES.LOGIN} state="expired" replace />
  const home = <Navigate to={ROUTES.HOME} replace />
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<HomePage />} />
      <Route path={ROUTES.LOGIN} element={user ? home : <AuthPage />} />
      <Route path={ROUTES.LEGACY_REGISTER} element={<Navigate to={ROUTES.REGISTER} replace />} />
    </Routes>
  )
}
