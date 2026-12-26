import { useState } from 'react'
import type { ReactNode } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Status, Toast } from '../../components/ui/Feedback'
import { InventoryList } from '../../features/admin/inventory/components/InventoryList'
import { getSummary } from '../../features/admin/inventory/services/inventoryService'
import { useRequest } from '../../hooks/useRequest'

export function InventoryPage(): ReactNode {
  const { data, error, retry } = useRequest(getSummary)
  const [toast, setToast] = useState<number | null>(null)

  function saved(): void {
    setToast(Date.now())
    retry()
  }

  return (
    <AdminLayout title="Quản lý tồn kho">
      {error && <Status state="error" message="Không thể tải tổng quan kho." onRetry={retry} />}
      {!data && !error && <Status state="loading" message="Đang tải tổng quan kho…" />}
      {data && (
        <section className="admin-metrics inventory-summary" aria-label="Tổng quan kho">
          <div className="card admin-metric">Đầu sách<strong>{data.totalTitles}</strong></div>
          <div className="card admin-metric">Tổng số cuốn<strong>{data.totalUnits}</strong></div>
          <div className="card admin-metric">Sắp hết hàng<strong>{data.lowStock}</strong></div>
          <div className="card admin-metric">Hết hàng<strong>{data.outOfStock}</strong></div>
        </section>
      )}
      <InventoryList onSaved={saved} />
      {toast && <Toast key={toast} tone="success" onClose={(): void => setToast(null)}>Đã cập nhật tồn kho.</Toast>}
    </AdminLayout>
  )
}
