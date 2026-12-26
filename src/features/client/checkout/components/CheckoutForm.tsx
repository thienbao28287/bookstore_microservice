import { faMoneyBill, faTruck } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Input, Select } from '../../../../components/ui/Fields'
import { Status, Toast } from '../../../../components/ui/Feedback'
import { RadioGroup, RadioGroupItem } from '../../../../components/ui/RadioGroup'
import { ROUTES } from '../../../../constants/routes'
import { useRequest } from '../../../../hooks/useRequest'
import { formatPrice } from '../../../../utils/formatPrice'
import { logout } from '../../auth/services/authService'
import { checkoutSchema } from '../schemas/checkoutSchema'
import type { CheckoutValues } from '../schemas/checkoutSchema'
import { orderError, placeOrder, previewOrder } from '../services/checkoutService'
import type { OrderPreview, OrderReceipt } from '../services/checkoutService'
import type { Profile } from '../../profile/services/profileService'
import { OrderReview } from './OrderReview'

interface CheckoutFormProps {
  profile: Profile
  note: string
  onBack: (note: string) => void
}

export function CheckoutForm({ profile, note, onBack }: CheckoutFormProps): ReactNode {
  const [code, setCode] = useState('')
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null)
  const submitting = useRef(false)
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const [otherAddress, setOtherAddress] = useState(!profile.address)
  const { register, control, setValue, getValues, handleSubmit, setError, clearErrors,
    formState: { errors, isSubmitting } } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      recipientName: profile.fullName ?? '',
      recipientPhone: profile.phone ?? '',
      shippingAddress: profile.address ?? '',
      note,
    },
  })
  const [recipientName, recipientPhone, shippingAddress] = useWatch({
    control, name: ['recipientName', 'recipientPhone', 'shippingAddress'],
  })
  const load = useCallback((signal: AbortSignal): Promise<OrderPreview> => previewOrder(code, signal), [code])
  const preview = useRequest(load)
  const order = preview.data ?? preview.previous

  function unfinished(feature: string): void {
    setToast({ id: Date.now(), message: feature + ' đang trong quá trình hoàn thiện.' })
  }

  function changeAddress(value: string): void {
    if (value === 'add') {
      unfinished('Thêm địa chỉ vào sổ địa chỉ')
      return
    }
    setOtherAddress(value === 'other')
    setValue('shippingAddress', value === 'other' ? '' : profile.address ?? '')
    clearErrors('shippingAddress')
  }

  function applyCode(value: string): void {
    clearErrors('root')
    if (value === code) preview.retry()
    else setCode(value)
  }

  async function submit(values: CheckoutValues): Promise<void> {
    if (submitting.current || receipt || !preview.data || !order?.items.length || order.problems.length) return
    if (order.promotion?.applied === false) return
    submitting.current = true
    try {
      setReceipt(await placeOrder(values, order))
    } catch (error: unknown) {
      setError('root', { message: orderError(error) })
      preview.retry()
    } finally {
      submitting.current = false
    }
  }

  function back(): void {
    onBack(getValues('note'))
  }

  if (receipt) {
    return (
      <section className="checkout-success">
        <h1>Đặt hàng thành công</h1>
        <p>Mã đơn hàng <strong>{receipt.code}</strong></p>
        <p>Thanh toán khi nhận hàng <strong>{formatPrice(receipt.total)}</strong></p>
        <Link className="btn" to={ROUTES.order(receipt.id)} replace>Xem đơn hàng</Link>
        <Link className="btn btn-outline" to={ROUTES.HOME} replace>Về trang chủ</Link>
      </section>
    )
  }

  return (
    <form className="checkout-form" onSubmit={(event: FormEvent<HTMLFormElement>): void => {
      void handleSubmit(submit)(event)
    }} noValidate>
      <section className="checkout-info">
        <div className="checkout-heading">
          <div>
            <h1>Thông tin nhận hàng</h1>
            <p className="checkout-email">{profile.email}</p>
          </div>
          <button type="button" disabled={isSubmitting} onClick={(): void => {
            void logout().catch((): void => setError('root', { message: 'Không thể xác nhận đăng xuất.' }))
          }}>Đăng xuất</button>
        </div>
        <Select id="address-book" label="Sổ địa chỉ" disabled={isSubmitting}
          value={otherAddress ? 'other' : 'account'} onChange={changeAddress}
          options={[
            ...(profile.address ? [{ value: 'account', label: 'Địa chỉ tài khoản' }] : []),
            { value: 'other', label: 'Địa chỉ khác' },
            { value: 'add', label: 'Thêm địa chỉ vào sổ địa chỉ' },
          ]} />
        <div className="checkout-recipient">
          <Input id="recipientName" label="Họ và tên" required disabled={isSubmitting}
            value={recipientName} error={errors.recipientName?.message}
            onChange={(value: string): void => setValue('recipientName', value, { shouldValidate: true })} />
          <Input id="recipientPhone" label="Số điện thoại" type="tel" required disabled={isSubmitting}
            value={recipientPhone} error={errors.recipientPhone?.message}
            onChange={(value: string): void => setValue('recipientPhone', value, { shouldValidate: true })} />
        </div>
        <Input id="shippingAddress" label="Địa chỉ nhận hàng" required disabled={isSubmitting}
          value={shippingAddress} error={errors.shippingAddress?.message}
          onChange={(value: string): void => {
            setOtherAddress(!profile.address || value !== profile.address)
            setValue('shippingAddress', value, { shouldValidate: true })
          }} />
        <div className="field">
          <textarea id="checkout-note" className="field-control" rows={2} maxLength={500}
            disabled={isSubmitting} placeholder=" " {...register('note')} />
          <label htmlFor="checkout-note" className="field-label">Ghi chú (tùy chọn)</label>
          {errors.note && <p role="alert" className="field-error">{errors.note.message}</p>}
        </div>
      </section>
      <section className="checkout-methods">
        <h2>Vận chuyển</h2>
        <div className="checkout-shipping">
          <FontAwesomeIcon icon={faTruck} />
          <span>Giao hàng tiêu chuẩn</span>
          <strong>{order ? formatPrice(order.shippingFee) : '…'}</strong>
        </div>
        <h2 id="payment-label">Thanh toán</h2>
        <RadioGroup className="checkout-payment" labelledBy="payment-label" value="COD"
          onChange={(value: string): void => { if (value !== 'COD') unfinished('Thanh toán ' + value) }}>
          <RadioGroupItem value="MoMo" disabled={isSubmitting}>MoMo</RadioGroupItem>
          <RadioGroupItem value="ZaloPay" disabled={isSubmitting}>ZaloPay</RadioGroupItem>
          <RadioGroupItem value="COD" disabled={isSubmitting}>
            Thanh toán khi nhận hàng (COD) <FontAwesomeIcon icon={faMoneyBill} />
          </RadioGroupItem>
        </RadioGroup>
        <div className="checkout-heading">
          <h2>Hóa đơn điện tử</h2>
          <button type="button" disabled={isSubmitting} onClick={(): void => unfinished('Hóa đơn điện tử')}>
            Gửi yêu cầu
          </button>
        </div>
      </section>
      {order ? (
        <OrderReview preview={order} code={code} busy={isSubmitting || !preview.data} onApply={applyCode}
          onBack={back} error={errors.root?.message} />
      ) : (
        <section className="checkout-review">
          {preview.error
            ? <Status state="error" message="Không thể tải đơn hàng." onRetry={preview.retry} />
            : <Status state="loading" message="Đang tải đơn hàng…" />}
          <button type="button" onClick={back}>Quay về giỏ hàng</button>
        </section>
      )}
      {toast && <Toast key={toast.id} tone="warning" onClose={(): void => setToast(null)}>{toast.message}</Toast>}
    </form>
  )
}
