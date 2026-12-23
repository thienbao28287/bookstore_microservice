import { Route, Routes } from 'react-router-dom'
import { ROUTES } from '../constants/routes'
import { HomePage } from '../pages/HomePage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<HomePage />} />
    </Routes>
  )
}
