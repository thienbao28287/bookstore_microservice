import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { faBan, faMagnifyingGlass, faPen, faTrashCan } from '../../../../assets/icons'
import { Status } from '../../../../components/ui/Feedback'
import { Input, Select } from '../../../../components/ui/Fields'
import { Pagination } from '../../../../components/ui/Pagination'
import { Badge } from '../../../../components/ui/Surfaces'
import { formatPrice } from '../../../../utils/formatPrice'
import type { Promotion, PromotionPage } from '../services/promotionService'

const labels = {
  RUNNING: 'Đang áp dụng',
  UPCOMING: 'Sắp diễn ra',
  EXPIRED: 'Hết hạn',
  DISABLED: 'Đã tắt',
  EXHAUSTED: 'Hết lượt',
}
const filters = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'RUNNING', label: labels.RUNNING },
  { value: 'UPCOMING', label: labels.UPCOMING },
  { value: 'EXPIRED', label: labels.EXPIRED },
  { value: 'DISABLED', label: labels.DISABLED },
]
const tones = { RUNNING: 'success', UPCOMING: 'warning', EXPIRED: 'neutral', DISABLED: 'neutral', EXHAUSTED: 'error' } as const

interface Actions {
  onEdit: (item: Promotion) => void
  onDelete: (item: Promotion) => void
}

function PromotionTable({ rows, onEdit, onDelete }: Actions & { rows: Promotion[] }): ReactNode {
  return (
    <table className="admin-table promotion-table" aria-label="Khuyến mãi">
      <thead>
        <tr>
          <th scope="col">Chương trình</th><th scope="col">Mức giảm</th><th scope="col">Thời gian</th>
          <th scope="col">Lượt dùng</th><th scope="col">Trạng thái</th><th scope="col">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((item: Promotion): ReactNode => (
          <tr key={item.id}>
            <th scope="row">{item.code}<small>{item.name}</small></th>
            <td>
              {item.discountType === 'percent' ? item.amount + '%' : formatPrice(item.amount)}
              {item.maxDiscount != null && <small>Tối đa {formatPrice(item.maxDiscount)}</small>}
              {!!item.minOrder && <small>Đơn từ {formatPrice(item.minOrder)}</small>}
            </td>
            <td>
              {new Date(item.startsAt).toLocaleDateString('vi-VN')}
              <small>đến {new Date(item.endsAt).toLocaleDateString('vi-VN')}</small>
            </td>
            <td>{item.usedCount}{item.usageLimit != null && ' / ' + item.usageLimit}<span className="mobile-label"> lượt</span></td>
            <td><Badge tone={tones[item.state]}>{labels[item.state]}</Badge></td>
            <td className="admin-row-actions">
              <button type="button" aria-label={'Sửa ' + item.code} onClick={(): void => onEdit(item)}>
                <FontAwesomeIcon icon={faPen} />
              </button>
              <button type="button" disabled={item.usedCount > 0 && !item.active}
                aria-label={(item.usedCount ? 'Tắt ' : 'Xóa ') + item.code} onClick={(): void => onDelete(item)}>
                <FontAwesomeIcon icon={item.usedCount ? faBan : faTrashCan} />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

interface Props extends Actions {
  result: { data: PromotionPage | null; error: boolean; retry: () => void }
  page: number
  onPage: (page: number) => void
  onFilter: (query: string) => void
}

export function PromotionList({ result, page, onPage, onFilter, onEdit, onDelete }: Props): ReactNode {
  const [query, setQuery] = useState('')
  const [state, setState] = useState('')
  const { data, error, retry } = result

  useEffect((): (() => void) => {
    const timer = setTimeout((): void => {
      const params = new URLSearchParams()
      if (query.trim()) params.set('q', query.trim())
      if (state) params.set('state', state)
      onFilter(params.toString())
    }, 300)
    return (): void => clearTimeout(timer)
  }, [query, state, onFilter])

  return (
    <section className="card admin-list" aria-label="Danh sách khuyến mãi">
      <div className="admin-filters">
        <div className="admin-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />
          <Input id="promotion-search" type="search" label="Tìm khuyến mãi"
            placeholder="Tìm mã hoặc tên chương trình" value={query} onChange={setQuery} />
        </div>
        <Select id="promotion-state" label="Trạng thái" options={filters} value={state} onChange={setState} />
      </div>
      {error && <Status state="error" message="Không thể tải khuyến mãi." onRetry={retry} />}
      {!data && !error && <Status state="loading" message="Đang tải khuyến mãi…" />}
      {data && !data.content.length && <Status state="empty" message="Không có khuyến mãi phù hợp." />}
      {data && data.content.length > 0 && (
        <>
          <div className="admin-table-area">
            <PromotionTable rows={data.content} onEdit={onEdit} onDelete={onDelete} />
          </div>
          <div className="admin-list-footer">
            <span>{data.totalElements} khuyến mãi</span>
            <Pagination page={page} pageCount={data.totalPages} onChange={onPage} />
          </div>
        </>
      )}
    </section>
  )
}
