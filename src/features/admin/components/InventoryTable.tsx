import type { ReactNode } from 'react'
import { Badge } from '../../../components/ui/Surfaces'
import { Button } from '../../../components/ui/Button'
import { Status } from '../../../components/ui/Feedback'
import { formatPrice } from '../../../utils/formatPrice'

export interface InventoryRow {
  id: number
  title: string
  stock: number
  price: number
  lowStockThreshold: number
}

interface InventoryProps {
  rows: InventoryRow[]
  onEdit: (row: InventoryRow) => void
}

export function InventoryTable({ rows, onEdit }: InventoryProps): ReactNode {
  if (rows.length === 0) return <Status state="empty" message="No books in inventory." />

  return (
    <div className="table-wrap">
      <table className="inventory-table" aria-label="Book inventory">
        <thead>
          <tr><th>Title</th><th>Price</th><th>Units</th><th>Status</th><th>Action</th></tr>
        </thead>
        <tbody>
          {rows.map((row: InventoryRow): ReactNode => (
            <tr key={row.id}>
              <th scope="row">{row.title}</th>
              <td><span className="mobile-label">Price</span>{formatPrice(row.price)}</td>
              <td><span className="mobile-label">Units</span>{row.stock}</td>
              <td>
                <span className="mobile-label">Status</span>
                {row.stock === 0 && <Badge tone="error">Out of stock</Badge>}
                {row.stock > 0 && row.stock <= row.lowStockThreshold && <Badge tone="warning">Low stock</Badge>}
                {row.stock > row.lowStockThreshold && <Badge tone="success">In stock</Badge>}
              </td>
              <td><Button variant="outline" label={'Edit ' + row.title} onClick={(): void => onEdit(row)}>Edit</Button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
