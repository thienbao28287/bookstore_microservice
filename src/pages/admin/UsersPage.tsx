import type { ReactNode } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { UserList } from '../../features/admin/users/components/UserList'

export function UsersPage(): ReactNode {
  return (
    <AdminLayout title="Quản lý người dùng">
      <UserList />
    </AdminLayout>
  )
}
