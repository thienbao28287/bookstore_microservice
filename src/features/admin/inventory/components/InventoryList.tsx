import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { faMagnifyingGlass } from '../../../../assets/icons'
import { Status } from '../../../../components/ui/Feedback'
import { Input, Select } from '../../../../components/ui/Fields'
import { Pagination } from '../../../../components/ui/Pagination'
import { useRequest } from '../../../../hooks/useRequest'
import { findByIsbn, getInventory } from '../services/inventoryService'
import type { InventoryItem, InventoryPageData } from '../services/inventoryService'
import { InventoryTable } from './InventoryTable'
import { InventoryDialog } from './InventoryDialog'

const levels = [
  { value: '', label: 'Tất cả mức tồn' },
  { value: 'LOW', label: 'Sắp hết hàng' },
  { value: 'OUT', label: 'Hết hàng' },
]

interface Props {
  onSaved: () => void
}

export function InventoryList({ onSaved }: Props): ReactNode {
  const [selected, setSelected] = useState<InventoryItem | null>(null)
  const [query, setQuery] = useState('')
  const [keyword, setKeyword] = useState('')
  const [level, setLevel] = useState('')
  const [page, setPage] = useState(1)

  useEffect((): (() => void) => {
    const timer = setTimeout((): void => {
      setKeyword(query.trim())
      setPage(1)
    }, 300)
    return (): void => clearTimeout(timer)
  }, [query])

  const isbn = keyword.replaceAll('-', '').toUpperCase()
  const lookup = /^(?:\d{9}[\dX]|\d{13})$/.test(isbn)
  const params = new URLSearchParams({ page: String(page - 1), size: '8' })
  if (keyword) params.set('q', keyword)
  if (level) params.set('level', level)
  const request = params.toString()
  const load = useCallback(async (signal: AbortSignal): Promise<InventoryPageData> => {
    if (!lookup) return getInventory(request, signal)
    const result = await findByIsbn(isbn, signal)
    if (level && result.content[0].level !== level) return { content: [], totalElements: 0, totalPages: 0 }
    return result
  }, [request, isbn, lookup, level])
  const { data, error, missing, retry } = useRequest(load)

  function saved(): void {
    setSelected(null)
    setPage(1)
    retry()
    onSaved()
  }

  function changeLevel(value: string): void {
    setLevel(value)
    setPage(1)
  }

  return (
    <section className="card admin-list" aria-label="Danh sách tồn kho">
      <div className="admin-filters">
        <div className="admin-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />
          <Input id="inventory-search" type="search" label="Tìm sách" placeholder="Tìm tên sách hoặc ISBN"
            value={query} onChange={setQuery} />
        </div>
        <Select id="inventory-level" label="Mức tồn" options={levels} value={level} onChange={changeLevel} />
      </div>
      {error && !missing && <Status state="error" message="Không thể tải tồn kho." onRetry={retry} />}
      {!data && !error && <Status state="loading" message="Đang tải tồn kho…" />}
      {missing && <Status state="empty" message="Không tìm thấy sách có ISBN này." />}
      {data && !data.content.length && <Status state="empty" message="Không có sách phù hợp." />}
      {data && data.content.length > 0 && (
        <>
          <div className="admin-table-area">
            <InventoryTable rows={data.content} onEdit={setSelected} />
          </div>
          <div className="admin-list-footer">
            <span>{data.totalElements} đầu sách</span>
            <Pagination page={page} pageCount={data.totalPages} onChange={setPage} />
          </div>
        </>
      )}
      {selected && <InventoryDialog item={selected} onClose={(): void => setSelected(null)} onSaved={saved} />}
    </section>
  )
}
