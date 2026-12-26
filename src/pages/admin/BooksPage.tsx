import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { faPlus } from '../../assets/icons'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Button } from '../../components/ui/Button'
import { Status, Toast } from '../../components/ui/Feedback'
import type { SelectOption } from '../../components/ui/Fields'
import { BookDialog, DeleteBook } from '../../features/admin/books/components/BookDialog'
import { BookForm } from '../../features/admin/books/components/BookForm'
import { BookList } from '../../features/admin/books/components/BookList'
import type { AdminBook } from '../../features/admin/books/services/adminBookService'
import { getCategories } from '../../features/admin/categories/services/categoryService'
import type { AdminCategory } from '../../features/admin/categories/services/categoryService'
import { useRequest } from '../../hooks/useRequest'

type Dialog = { type: 'create' } | { type: 'view' | 'edit' | 'delete'; book: AdminBook }

export function BooksPage(): ReactNode {
  const { data, error, retry } = useRequest(getCategories)
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const [revision, setRevision] = useState(0)
  const categories = data?.map((category: AdminCategory): SelectOption => ({
    value: String(category.id),
    label: category.name + (category.active ? '' : ' (Đã ẩn)'),
  })) ?? []

  function close(): void {
    setDialog(null)
  }

  function open(next: Dialog): void {
    setToast(null)
    setDialog(next)
  }

  function saved(message: string): void {
    close()
    setToast({ id: Date.now(), message })
    setRevision(revision + 1)
  }

  return (
    <AdminLayout title="Quản lý sách" actions={
      <Button disabled={!data} onClick={(): void => open({ type: 'create' })}>
        <FontAwesomeIcon icon={faPlus} /> Thêm sách
      </Button>
    }>
      {error && <Status state="error" message="Không thể tải danh mục sách." onRetry={retry} />}
      {!data && !error && <Status state="loading" message="Đang tải danh mục…" />}
      {data && <BookList key={revision} categories={categories}
        onView={(book: AdminBook): void => open({ type: 'view', book })}
        onEdit={(book: AdminBook): void => open({ type: 'edit', book })}
        onDelete={(book: AdminBook): void => open({ type: 'delete', book })} />}
      {dialog?.type === 'create' && <BookForm categories={categories} onClose={close} onSaved={saved} />}
      {dialog?.type === 'delete' && <DeleteBook book={dialog.book} onClose={close} onSaved={saved} />}
      {(dialog?.type === 'view' || dialog?.type === 'edit') && (
        <BookDialog id={dialog.book.id} editing={dialog.type === 'edit'} categories={categories}
          onClose={close} onSaved={saved} />
      )}
      {toast && <Toast key={toast.id} tone="success" onClose={(): void => setToast(null)}>{toast.message}</Toast>}
    </AdminLayout>
  )
}
