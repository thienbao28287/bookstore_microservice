import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../../../../app/store'
import { faEye, faMagnifyingGlass } from '../../../../assets/icons'
import { Status, Toast } from '../../../../components/ui/Feedback'
import { Input, Select } from '../../../../components/ui/Fields'
import { Pagination } from '../../../../components/ui/Pagination'
import { Badge } from '../../../../components/ui/Surfaces'
import { useRequest } from '../../../../hooks/useRequest'
import { getUsers, roleLabel } from '../services/adminUserService'
import type { AdminUser, UserPage } from '../services/adminUserService'
import { UserDialog } from './UserDialog'

const roles = [
  { value: '', label: 'Tất cả vai trò' },
  { value: 'ADMIN', label: roleLabel('ADMIN') },
  { value: 'CUSTOMER', label: roleLabel('CUSTOMER') },
]
const statuses = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'true', label: 'Hoạt động' },
  { value: 'false', label: 'Đã khóa' },
]

interface TableProps {
  users: AdminUser[]
  currentId: number
  onView: (id: number) => void
}

function UserTable({ users, currentId, onView }: TableProps): ReactNode {
  return (
    <table className="admin-table admin-users-table" aria-label="Người dùng">
      <thead>
        <tr>
          <th scope="col">Tài khoản</th><th scope="col">Số điện thoại</th><th scope="col">Vai trò</th>
          <th scope="col">Ngày tạo</th><th scope="col">Trạng thái</th><th scope="col">Chi tiết</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user: AdminUser): ReactNode => (
          <tr key={user.id}>
            <th scope="row">
              {user.fullName || 'Chưa cập nhật'}{user.id === currentId && ' (Bạn)'}
              <small>{user.email || 'Chưa có email'}</small>
            </th>
            <td>{user.phone || '—'}</td>
            <td>{roleLabel(user.role)}</td>
            <td>{new Date(user.createdAt).toLocaleDateString('vi-VN')}</td>
            <td><Badge tone={user.active ? 'success' : 'error'}>{user.active ? 'Hoạt động' : 'Đã khóa'}</Badge></td>
            <td className="admin-row-actions">
              <button type="button" aria-label={'Xem tài khoản ' + (user.email || user.id)}
                onClick={(): void => onView(user.id)}>
                <FontAwesomeIcon icon={faEye} />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function UserList(): ReactNode {
  const currentId = useSelector((state: RootState) => state.auth.user?.id)
  const [query, setQuery] = useState('')
  const [keyword, setKeyword] = useState('')
  const [role, setRole] = useState('')
  const [active, setActive] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<number | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect((): (() => void) => {
    const timer = setTimeout((): void => {
      setKeyword(query.trim())
      setPage(1)
    }, 300)
    return (): void => clearTimeout(timer)
  }, [query])

  const params = new URLSearchParams({ page: String(page - 1), size: '8' })
  if (keyword) params.set('q', keyword)
  if (role) params.set('role', role)
  if (active) params.set('active', active)
  const request = params.toString()
  const load = useCallback((signal: AbortSignal): Promise<UserPage> => getUsers(request, signal), [request])
  const { data, error, retry } = useRequest(load)

  function saved(message: string): void {
    setSelected(null)
    setToast(message)
    if (active && data?.content.length === 1 && page > 1) setPage(page - 1)
    retry()
  }

  if (currentId === undefined) return null
  return (
    <section className="card admin-list" aria-label="Danh sách người dùng">
      <div className="admin-filters">
        <div className="admin-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />
          <Input id="user-search" type="search" label="Tìm người dùng"
            placeholder="Họ tên, email hoặc số điện thoại" value={query} onChange={setQuery} />
        </div>
        <Select id="user-role" label="Vai trò" options={roles} value={role}
          onChange={(value: string): void => { setRole(value); setPage(1) }} />
        <Select id="user-status" label="Trạng thái" options={statuses} value={active}
          onChange={(value: string): void => { setActive(value); setPage(1) }} />
      </div>
      {error && <Status state="error" message="Không thể tải danh sách người dùng." onRetry={retry} />}
      {!data && !error && <Status state="loading" message="Đang tải người dùng…" />}
      {data && !data.content.length && <Status state="empty" message="Không có người dùng phù hợp." />}
      {data && data.content.length > 0 && (
        <>
          <div className="admin-table-area">
            <UserTable users={data.content} currentId={currentId} onView={setSelected} />
          </div>
          <div className="admin-list-footer">
            <span>{data.totalElements} tài khoản</span>
            <Pagination page={page} pageCount={data.totalPages} onChange={setPage} />
          </div>
        </>
      )}
      {selected !== null && <UserDialog id={selected} currentId={currentId} onClose={(): void => setSelected(null)}
        onSaved={saved} onRefresh={retry} />}
      {toast && <Toast key={toast} tone="success" onClose={(): void => setToast(null)}>{toast}</Toast>}
    </section>
  )
}
