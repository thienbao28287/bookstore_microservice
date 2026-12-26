import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { ControllerRenderProps } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Notice, Status } from '../../../../components/ui/Feedback'
import { Input } from '../../../../components/ui/Fields'
import { Modal } from '../../../../components/ui/Surfaces'
import { useRequest } from '../../../../hooks/useRequest'
import { formatPrice } from '../../../../utils/formatPrice'
import { statusLabel } from '../../../../utils/orderStatus'
import { getOrder, orderUpdateError, updateOrderStatus } from '../services/adminOrderService'
import type { OrderDetail, OrderStatus } from '../services/adminOrderService'

const actions: Record<OrderStatus, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Xác nhận đơn',
  SHIPPING: 'Bắt đầu giao',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Hủy đơn',
}
const reasonSchema = z.object({ reason: z.string().trim().max(255, 'Lý do tối đa 255 ký tự.') })
type Values = z.infer<typeof reasonSchema>

function OrderDetails({ order }: { order: OrderDetail }): ReactNode {
  return (
    <div className="admin-order-details">
      <div>
        <strong>Người nhận</strong>
        <p>{order.recipientName} · {order.recipientPhone}</p>
        <p>{order.shippingAddress}</p>
        {order.note && <p>Ghi chú · {order.note}</p>}
      </div>
      <div>
        <strong>Người đặt</strong>
        <p>{order.customerName}</p>
        <p>{order.customerEmail}</p>
        <p>{order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : order.paymentMethod}</p>
      </div>
      <ul>
        {order.items.map((item: OrderDetail['items'][number], index: number): ReactNode => (
          <li key={index}>
            <span>{item.title}<small>{formatPrice(item.unitPrice)} × {item.quantity}</small></span>
            <strong>{formatPrice(item.lineTotal)}</strong>
          </li>
        ))}
      </ul>
      <dl>
        <dt>Tạm tính</dt><dd>{formatPrice(order.subtotal)}</dd>
        <dt>Giảm giá {order.promotionCode}</dt><dd>{formatPrice(order.discount)}</dd>
        <dt>Phí vận chuyển</dt><dd>{formatPrice(order.shippingFee)}</dd>
        <dt>Tổng tiền</dt><dd>{formatPrice(order.total)}</dd>
      </dl>
      {order.cancelReason && <Notice tone="warning">Lý do hủy · {order.cancelReason}</Notice>}
    </div>
  )
}

interface Props {
  id: number
  onClose: () => void
  onSaved: () => void
  onRefresh: () => void
}

export function AdminOrderDialog({ id, onClose, onSaved, onRefresh }: Props): ReactNode {
  const load = useCallback((signal: AbortSignal): Promise<OrderDetail> => getOrder(id, signal), [id])
  const { data, error, missing, retry } = useRequest(load)
  const [next, setNext] = useState<OrderStatus | null>(null)
  const { control, handleSubmit, reset, setError, formState: { errors, isSubmitting } } =
    useForm<Values>({ resolver: zodResolver(reasonSchema), defaultValues: { reason: '' } })

  function back(): void {
    reset()
    setNext(null)
  }

  function reload(): void {
    back()
    retry()
  }

  async function submit({ reason }: Values): Promise<void> {
    if (!next || !data?.nextStatuses.includes(next)) return
    try {
      await updateOrderStatus(id, next, reason)
      onSaved()
    } catch (cause: unknown) {
      onRefresh()
      setError('root', { message: orderUpdateError(cause) })
    }
  }

  return (
    <Modal title={data ? 'Đơn hàng ' + data.code : 'Chi tiết đơn hàng'} className="admin-order-dialog"
      onClose={(): void => { if (!isSubmitting) onClose() }}>
      {error && <Status state="error" message={missing ? 'Không tìm thấy đơn hàng.' : 'Không thể tải chi tiết đơn.'}
        onRetry={retry} />}
      {!data && !error && <Status state="loading" message="Đang tải chi tiết đơn…" />}
      {data && (
        <>
          <p>{statusLabel(data.status)} · {new Date(data.createdAt).toLocaleString('vi-VN')}</p>
          {!next && (
            <>
              <OrderDetails order={data} />
              <div className="actions">
                {data.nextStatuses.map((value: OrderStatus): ReactNode => (
                  <Button key={value} variant={value === 'CANCELLED' ? 'outline' : 'primary'}
                    onClick={(): void => setNext(value)}>{actions[value]}</Button>
                ))}
              </div>
            </>
          )}
          {next && (
            <form onSubmit={handleSubmit(submit)}>
              <p>{next === 'CANCELLED' ? 'Bạn chắc chắn muốn hủy đơn này?' : 'Chuyển trạng thái sang “' + statusLabel(next) + '”?'}</p>
              {next === 'CANCELLED' && (
                <Controller name="reason" control={control} render={({ field }: {
                  field: ControllerRenderProps<Values, 'reason'>
                }): ReactElement => (
                  <Input id="order-cancel-reason" label="Lý do hủy (tùy chọn)" value={field.value}
                    onChange={field.onChange} error={errors.reason?.message} disabled={isSubmitting} />
                )} />
              )}
              {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
              <div className="actions">
                {!errors.root && <Button variant="outline" disabled={isSubmitting} onClick={back}>Quay lại</Button>}
                {errors.root ? <Button onClick={reload}>Tải lại đơn</Button> :
                  <Button type="submit" loading={isSubmitting}>{next === 'CANCELLED' ? 'Xác nhận hủy' : 'Xác nhận'}</Button>}
              </div>
            </form>
          )}
        </>
      )}
    </Modal>
  )
}
