import { Route, Routes } from 'react-router-dom'
import { ROUTES } from '../constants/routes'
import { HomePage } from '../pages/HomePage'
import type { ReactNode } from 'react'

export function AppRoutes(): ReactNode {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<HomePage />} />
    </Routes>
  )
}
