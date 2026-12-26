import type { ReactNode } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { AdminOrderList } from '../../features/admin/orders/components/AdminOrderList'

export function AdminOrdersPage(): ReactNode {
  return (
    <AdminLayout title="Quản lý đơn hàng">
      <AdminOrderList />
    </AdminLayout>
  )
}
