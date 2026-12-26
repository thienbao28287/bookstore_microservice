import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { faEye, faMagnifyingGlass, faPen, faTrashCan } from '../../../../assets/icons'
import { Status } from '../../../../components/ui/Feedback'
import { Input, Select } from '../../../../components/ui/Fields'
import type { SelectOption } from '../../../../components/ui/Fields'
import { Pagination } from '../../../../components/ui/Pagination'
import { Badge } from '../../../../components/ui/Surfaces'
import { useRequest } from '../../../../hooks/useRequest'
import { formatPrice } from '../../../../utils/formatPrice'
import { bookStatus, statusLabels } from '../schemas/bookSchema'
import { getBooks } from '../services/adminBookService'
import type { AdminBook, BookPage } from '../services/adminBookService'

interface ListProps {
  categories: SelectOption[]
  onView: (book: AdminBook) => void
  onEdit: (book: AdminBook) => void
  onDelete: (book: AdminBook) => void
}

const statuses = bookStatus.options.map((value: AdminBook['status']): SelectOption => ({ value, label: statusLabels[value] }))

export function BookList({ categories, onView, onEdit, onDelete }: ListProps): ReactNode {
  const [query, setQuery] = useState('')
  const [keyword, setKeyword] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  useEffect((): (() => void) => {
    const timer = setTimeout((): void => {
      setKeyword(query.trim())
      setPage(1)
    }, 300)
    return (): void => clearTimeout(timer)
  }, [query])

  const params = new URLSearchParams({ page: String(page - 1), size: '8' })
  if (keyword) params.set('q', keyword)
  if (categoryId) params.set('categoryId', categoryId)
  if (status) params.set('status', status)
  const request = params.toString()
  const load = useCallback((signal: AbortSignal): Promise<BookPage> => getBooks(request, signal), [request])
  const { data, error, retry } = useRequest(load)

  return (
    <section className="card admin-list" aria-label="Danh sách sách">
      <div className="admin-filters">
        <div className="admin-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />
          <Input id="admin-book-search" type="search" label="Tìm sách" placeholder="Tìm tên sách, tác giả hoặc ISBN"
            value={query} onChange={setQuery} />
        </div>
        <Select id="admin-book-category" label="Danh mục" options={[{ value: '', label: 'Tất cả danh mục' }, ...categories]}
          value={categoryId} onChange={(value: string): void => { setCategoryId(value); setPage(1) }} />
        <Select id="admin-book-status" label="Trạng thái" options={[{ value: '', label: 'Tất cả trạng thái' }, ...statuses]}
          value={status} onChange={(value: string): void => { setStatus(value); setPage(1) }} />
      </div>
      {error && <Status state="error" message="Không thể tải danh sách sách." onRetry={retry} />}
      {!data && !error && <Status state="loading" message="Đang tải sách…" />}
      {data && !data.content.length && <Status state="empty" message="Không tìm thấy sách." />}
      {data && data.content.length > 0 && (
        <>
          <div className="admin-table-area">
            <table className="admin-table book-table" aria-label="Sách">
              <thead>
                <tr>
                  <th scope="col">Tên sách</th><th scope="col">Danh mục</th><th scope="col">Giá bán</th>
                  <th scope="col">Tồn kho</th><th scope="col">Trạng thái</th><th scope="col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((book: AdminBook): ReactNode => (
                  <tr key={book.id}>
                    <th scope="row">
                      <button type="button" className="admin-book-title" onClick={(): void => onView(book)}>
                        {book.title}
                      </button>
                      <small>{book.author}</small>
                    </th>
                    <td>{categories.find((item: SelectOption): boolean => item.value === String(book.categoryId))?.label
                      ?? 'Chưa phân loại'}</td>
                    <td><span className="mobile-label">Giá bán</span>{formatPrice(book.price)}</td>
                    <td><span className="mobile-label">Tồn kho</span>{book.stock}</td>
                    <td><Badge tone={book.status === 'ACTIVE' ? 'success' : 'neutral'}>{statusLabels[book.status]}</Badge></td>
                    <td className="admin-row-actions">
                      <button type="button" aria-label={'Xem ' + book.title} title="Xem chi tiết" onClick={(): void => onView(book)}>
                        <FontAwesomeIcon icon={faEye} />
                      </button>
                      <button type="button" aria-label={'Sửa ' + book.title} title="Sửa sách" onClick={(): void => onEdit(book)}>
                        <FontAwesomeIcon icon={faPen} />
                      </button>
                      <button type="button" aria-label={'Xóa ' + book.title} title="Xóa sách" onClick={(): void => onDelete(book)}>
                        <FontAwesomeIcon icon={faTrashCan} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="admin-list-footer">
            <span>{data.totalElements} sách</span>
            <Pagination page={page} pageCount={data.totalPages} onChange={setPage} />
          </div>
        </>
      )}
    </section>
  )
}
