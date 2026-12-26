import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { Button } from '../../../../components/ui/Button'
import { Notice } from '../../../../components/ui/Feedback'
import { Modal } from '../../../../components/ui/Surfaces'
import { cancelOrder, getOrder } from '../services/orderService'
import type { OrderDetail } from '../services/orderService'

const reasonLimit = 255

interface CancelOrderProps {
  order: OrderDetail
  onUpdate: (order: OrderDetail, message: string) => void
}

export function CancelOrder({ order, onUpdate }: CancelOrderProps): ReactNode {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const check = useRef<AbortController | null>(null)

  useEffect((): (() => void) => {
    const controller = new AbortController()
    check.current = controller
    return (): void => controller.abort()
  }, [])

  function close(): void {
    if (pending) return
    setOpen(false)
    setReason('')
    setError('')
  }

  async function confirm(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const signal = check.current?.signal
    if (pending || reason.length > reasonLimit || !signal) return
    setPending(true)
    setError('')
    try {
      const updated = await cancelOrder(order.id, reason.trim())
      if (!signal.aborted) onUpdate(updated, 'Đã hủy đơn hàng ' + order.code + '.')
    } catch {
      if (signal.aborted) return
      // Kiểm tra lại trạng thái trước khi cho phép gửi yêu cầu hủy lần nữa.
      try {
        const latest = await getOrder(order.id, signal)
        if (!latest.cancellable) {
          onUpdate(latest, latest.status === 'CANCELLED'
            ? 'Đơn hàng đã được hủy.'
            : 'Đơn hàng đã thay đổi trạng thái và không thể hủy.')
        } else {
          setError('Không thể hủy đơn hàng. Vui lòng thử lại.')
        }
      } catch {
        if (!signal.aborted) setError('Chưa xác nhận được kết quả hủy. Vui lòng tải lại trang để kiểm tra đơn hàng.')
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="cancel-order">
      <Button variant="outline" onClick={(): void => setOpen(true)}>Hủy đơn hàng</Button>
      {open && (
        <Modal title="Hủy đơn hàng" onClose={close}>
          <form className="cancel-form" onSubmit={confirm} aria-busy={pending}>
            <p>Bạn muốn hủy đơn hàng <strong>{order.code}</strong>?</p>
            <div className="field">
              <textarea id="cancel-reason" className="field-control" rows={4} placeholder=" "
                value={reason} maxLength={reasonLimit} readOnly={pending}
                onChange={(event: ChangeEvent<HTMLTextAreaElement>): void => setReason(event.target.value)} />
              <label className="field-label" htmlFor="cancel-reason">Lý do hủy (tùy chọn)</label>
              <small>{reason.length}/{reasonLimit}</small>
            </div>
            {error && <Notice tone="error">{error}</Notice>}
            <div className="actions">
              <Button variant="outline" disabled={pending} onClick={close}>Giữ đơn hàng</Button>
              <Button type="submit" loading={pending}>Xác nhận hủy</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
