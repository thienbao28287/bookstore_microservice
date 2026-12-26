import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { faPlus } from '../../assets/icons'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Button } from '../../components/ui/Button'
import { Status, Toast } from '../../components/ui/Feedback'
import { CategoryForm, DeleteCategory } from '../../features/admin/categories/components/CategoryDialog'
import { CategoryList } from '../../features/admin/categories/components/CategoryList'
import { getCategories } from '../../features/admin/categories/services/categoryService'
import type { AdminCategory } from '../../features/admin/categories/services/categoryService'
import { useRequest } from '../../hooks/useRequest'

type Dialog = { type: 'create' } | { type: 'edit' | 'delete'; category: AdminCategory }

export function CategoriesPage(): ReactNode {
  const { data, error, retry } = useRequest(getCategories)
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)

  function close(): void {
    setDialog(null)
  }

  function saved(message: string): void {
    close()
    setToast({ id: Date.now(), message })
    retry()
  }

  return (
    <AdminLayout title="Quản lý danh mục" actions={
      <Button disabled={!data} onClick={(): void => setDialog({ type: 'create' })}>
        <FontAwesomeIcon icon={faPlus} /> Thêm danh mục
      </Button>
    }>
      {error && <Status state="error" message="Không thể tải danh mục." onRetry={retry} />}
      {!data && !error && <Status state="loading" message="Đang tải danh mục…" />}
      {data && <CategoryList categories={data}
        onEdit={(category: AdminCategory): void => setDialog({ type: 'edit', category })}
        onDelete={(category: AdminCategory): void => setDialog({ type: 'delete', category })} />}
      {dialog?.type === 'delete' && <DeleteCategory category={dialog.category} onClose={close} onSaved={saved} />}
      {dialog && dialog.type !== 'delete' && (
        <CategoryForm category={dialog.type === 'edit' ? dialog.category : undefined} onClose={close} onSaved={saved} />
      )}
      {toast && <Toast key={toast.id} tone="success" onClose={(): void => setToast(null)}>{toast.message}</Toast>}
    </AdminLayout>
  )
}
