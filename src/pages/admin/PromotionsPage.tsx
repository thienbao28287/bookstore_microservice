import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { faPlus } from '../../assets/icons'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Button } from '../../components/ui/Button'
import { Toast } from '../../components/ui/Feedback'
import { DeletePromotion, PromotionForm } from '../../features/admin/promotions/components/PromotionDialog'
import { PromotionList } from '../../features/admin/promotions/components/PromotionList'
import { getPromotions } from '../../features/admin/promotions/services/promotionService'
import type { Promotion, PromotionPage } from '../../features/admin/promotions/services/promotionService'
import { useRequest } from '../../hooks/useRequest'

type Dialog = { type: 'create' } | { type: 'edit' | 'delete'; item: Promotion }

export function PromotionsPage(): ReactNode {
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState('')
  const params = new URLSearchParams(filters)
  params.set('page', String(page - 1))
  params.set('size', '6')
  const request = params.toString()
  const load = useCallback((signal: AbortSignal): Promise<PromotionPage> => getPromotions(request, signal), [request])
  const result = useRequest(load)

  const filter = useCallback((query: string): void => {
    setFilters(query)
    setPage(1)
  }, [])

  function close(): void {
    setDialog(null)
  }

  function saved(message: string): void {
    close()
    setToast({ id: Date.now(), message })
    setPage(1)
    result.retry()
  }

  return (
    <AdminLayout title="Quản lý khuyến mãi" actions={
      <Button onClick={(): void => setDialog({ type: 'create' })}>
        <FontAwesomeIcon icon={faPlus} /> Thêm khuyến mãi
      </Button>
    }>
      <PromotionList result={result} page={page} onPage={setPage} onFilter={filter}
        onEdit={(item: Promotion): void => setDialog({ type: 'edit', item })}
        onDelete={(item: Promotion): void => setDialog({ type: 'delete', item })} />
      {dialog?.type === 'delete' && <DeletePromotion item={dialog.item} onClose={close} onSaved={saved} />}
      {dialog && dialog.type !== 'delete' && (
        <PromotionForm item={dialog.type === 'edit' ? dialog.item : undefined} onClose={close} onSaved={saved} />
      )}
      {toast && <Toast key={toast.id} tone="success" onClose={(): void => setToast(null)}>{toast.message}</Toast>}
    </AdminLayout>
  )
}
