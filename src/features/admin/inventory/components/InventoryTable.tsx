import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { ReactNode } from 'react'
import { faPen } from '../../../../assets/icons'
import { Badge } from '../../../../components/ui/Surfaces'
import { formatPrice } from '../../../../utils/formatPrice'
import type { InventoryItem } from '../services/inventoryService'

interface InventoryProps {
  rows: InventoryItem[]
  onEdit: (row: InventoryItem) => void
}

export function InventoryTable({ rows, onEdit }: InventoryProps): ReactNode {
  return (
    <table className="admin-table inventory-table" aria-label="Tồn kho sách">
      <thead>
        <tr>
          <th scope="col">Tên sách</th><th scope="col">ISBN</th><th scope="col">Giá bán</th>
          <th scope="col">Tồn kho</th><th scope="col">Ngưỡng cảnh báo</th>
          <th scope="col">Trạng thái</th><th scope="col">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row: InventoryItem): ReactNode => (
          <tr key={row.id}>
            <th scope="row">
              {row.title}
              {row.status === 'INACTIVE' && <small>Ngừng kinh doanh</small>}
            </th>
            <td><span className="mobile-label">ISBN</span>{row.isbn || '—'}</td>
            <td><span className="mobile-label">Giá bán</span>{formatPrice(row.price)}</td>
            <td><span className="mobile-label">Tồn kho</span><strong>{row.stock}</strong></td>
            <td><span className="mobile-label">Ngưỡng cảnh báo</span>{row.lowStockThreshold}</td>
            <td>
              {row.level === 'OUT' && <Badge tone="error">Hết hàng</Badge>}
              {row.level === 'LOW' && <Badge tone="warning">Sắp hết hàng</Badge>}
              {row.level === 'OK' && <Badge tone="success">Còn hàng</Badge>}
            </td>
            <td className="admin-row-actions">
              <button type="button" aria-label={'Cập nhật tồn kho ' + row.title} title="Cập nhật tồn kho"
                onClick={(): void => onEdit(row)}>
                <FontAwesomeIcon icon={faPen} />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
