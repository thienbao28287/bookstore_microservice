import { faCircleInfo } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { faMagnifyingGlass, faPen, faTrashCan } from '../../../../assets/icons'
import { Status } from '../../../../components/ui/Feedback'
import { Input, Select } from '../../../../components/ui/Fields'
import { Pagination } from '../../../../components/ui/Pagination'
import { Badge } from '../../../../components/ui/Surfaces'
import type { AdminCategory } from '../services/categoryService'

interface ListProps {
  categories: AdminCategory[]
  onEdit: (category: AdminCategory) => void
  onDelete: (category: AdminCategory) => void
}

const pageSize = 8
const options = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'active', label: 'Đang hiển thị' },
  { value: 'hidden', label: 'Đã ẩn' },
]

function searchText(value: string): string {
  return value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd')
}

export function CategoryList({ categories, onEdit, onDelete }: ListProps): ReactNode {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const keyword = searchText(query)
  const visible = categories.filter((category: AdminCategory): boolean =>
    (status === 'all' || category.active === (status === 'active')) &&
    searchText(category.name).includes(keyword)
  )
  const pageCount = Math.ceil(visible.length / pageSize)
  const start = (page - 1) * pageSize
  const pageItems = visible.slice(start, start + pageSize)

  function changeQuery(value: string): void {
    setQuery(value)
    setPage(1)
  }

  function changeStatus(value: string): void {
    setStatus(value)
    setPage(1)
  }

  return (
    <section className="card admin-list" aria-label="Danh sách danh mục">
      <div className="admin-filters">
        <div className="admin-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />
          <Input id="admin-search" type="search" label="Tìm danh mục" placeholder="Tìm danh mục"
            value={query} onChange={changeQuery} />
        </div>
        <Select id="category-status" label="Trạng thái" options={options} value={status} onChange={changeStatus} />
      </div>
      {!visible.length ? (
        <Status state="empty" message={categories.length ? 'Không tìm thấy danh mục phù hợp.' : 'Chưa có danh mục.'} />
      ) : (
        <>
          <div className="admin-table-area">
            <table className="admin-table category-table" aria-label="Danh mục sách">
              <thead>
                <tr>
                  <th scope="col">Tên danh mục</th><th scope="col">Mô tả</th><th scope="col">Số sách</th>
                  <th scope="col">Trạng thái</th><th scope="col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((category: AdminCategory): ReactNode => (
                  <tr key={category.id}>
                    <th scope="row">{category.name}</th>
                    <td>{category.description || '—'}</td>
                    <td><span className="mobile-label">Số sách</span>{category.bookCount}</td>
                    <td><Badge tone={category.active ? 'success' : 'neutral'}>
                      {category.active ? 'Đang hiển thị' : 'Đã ẩn'}
                    </Badge></td>
                    <td className="admin-row-actions">
                      <button type="button" aria-label={'Sửa ' + category.name} title="Sửa danh mục"
                        onClick={(): void => onEdit(category)}>
                        <FontAwesomeIcon icon={faPen} />
                      </button>
                      <button type="button" aria-label={'Xóa ' + category.name} disabled={category.bookCount > 0}
                        title={category.bookCount > 0 ? 'Danh mục còn sách' : 'Xóa danh mục'}
                        onClick={(): void => onDelete(category)}>
                        <FontAwesomeIcon icon={faTrashCan} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="admin-list-footer">
            <p className="category-hint"><FontAwesomeIcon icon={faCircleInfo} /> Chỉ có thể xóa danh mục chưa có sách.</p>
            <Pagination page={page} pageCount={pageCount} onChange={setPage} />
          </div>
        </>
      )}
    </section>
  )
}
