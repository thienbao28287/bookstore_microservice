import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { ROUTES } from '../../constants/routes'

export function AdminPage(): ReactNode {
  return (
    <AdminLayout title="Quản trị" links={[{ label: 'Trang quản trị', path: ROUTES.ADMIN }]}>
      <Link to={ROUTES.HOME}>Về cửa hàng</Link>
    </AdminLayout>
  )
}
