import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from '../../../../components/ui/Button'
import { Notice, Status } from '../../../../components/ui/Feedback'
import type { SelectOption } from '../../../../components/ui/Fields'
import { Modal } from '../../../../components/ui/Surfaces'
import { useRequest } from '../../../../hooks/useRequest'
import { formatPrice } from '../../../../utils/formatPrice'
import { statusLabels } from '../schemas/bookSchema'
import { bookError, deleteBook, getBook } from '../services/adminBookService'
import type { AdminBook } from '../services/adminBookService'
import { BookForm } from './BookForm'

interface DialogProps {
  onClose: () => void
  onSaved: (message: string) => void
}

interface DetailProps extends DialogProps {
  id: number
  editing: boolean
  categories: SelectOption[]
}

export function BookDialog({ id, editing, categories, onClose, onSaved }: DetailProps): ReactNode {
  const load = useCallback((signal: AbortSignal): Promise<AdminBook> => getBook(id, signal), [id])
  const { data: book, error, missing, retry } = useRequest(load)
  if (!book) {
    return (
      <Modal title={editing ? 'Sửa sách' : 'Chi tiết sách'} onClose={onClose}>
        {error
          ? <Status state="error" message={missing ? 'Sách không còn tồn tại.' : 'Không thể tải thông tin sách.'} onRetry={retry} />
          : <Status state="loading" message="Đang tải thông tin sách…" />}
      </Modal>
    )
  }
  if (editing) return <BookForm book={book} categories={categories} onClose={onClose} onSaved={onSaved} />
  const category = categories.find((item: SelectOption): boolean => item.value === String(book.categoryId))
  const details = [
    ['Tác giả', book.author], ['ISBN', book.isbn], ['Danh mục', category?.label ?? 'Chưa phân loại'],
    ['Trạng thái', statusLabels[book.status]], ['Giá bán', formatPrice(book.price)],
    ['Giá bìa', book.listPrice === null ? null : formatPrice(book.listPrice)], ['Tồn kho', book.stock],
    ['Nhà xuất bản', book.publisher], ['Năm xuất bản', book.publishedYear], ['Số trang', book.pages],
    ['Kích thước', book.dimensions], ['Độ tuổi', book.ageGroup],
  ]
  return (
    <Modal title="Chi tiết sách" className="admin-book-dialog" onClose={onClose}>
      <div className="admin-book-details">
        {book.imageUrl && <img src={book.imageUrl} alt={'Bìa ' + book.title} />}
        <h3>{book.title}</h3>
        <dl>
          {details.map(([label, value]: typeof details[number]): ReactNode => (
            <div key={label}><dt>{label}</dt><dd>{value === '' ? '—' : value ?? '—'}</dd></div>
          ))}
        </dl>
        {book.description && <p>{book.description}</p>}
      </div>
    </Modal>
  )
}

export function DeleteBook({ book, onClose, onSaved }: DialogProps & { book: AdminBook }): ReactNode {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function confirm(): Promise<void> {
    if (pending) return
    setPending(true)
    try {
      onSaved(await deleteBook(book.id))
    } catch (cause: unknown) {
      setError(bookError(cause))
      setPending(false)
    }
  }

  return (
    <Modal title="Xóa sách" onClose={(): void => { if (!pending) onClose() }}>
      <div className="admin-delete">
        <p>Bạn muốn xóa <strong>{book.title}</strong>?</p>
        <p>Sách chưa có đơn hàng sẽ bị xóa vĩnh viễn. Sách đã có đơn hàng sẽ chuyển sang ngừng kinh doanh.</p>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="actions">
          <Button variant="outline" disabled={pending} onClick={onClose}>Hủy</Button>
          <Button loading={pending} onClick={confirm}>Xác nhận xóa</Button>
        </div>
      </div>
    </Modal>
  )
}
