import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from '../../../../components/ui/Button'
import { Notice, Status } from '../../../../components/ui/Feedback'
import { Badge, Modal } from '../../../../components/ui/Surfaces'
import { useRequest } from '../../../../hooks/useRequest'
import { getUser, roleLabel, setUserActive, userUpdateError } from '../services/adminUserService'
import type { UserDetail } from '../services/adminUserService'

interface Props {
  id: number
  currentId: number
  onClose: () => void
  onSaved: (message: string) => void
  onRefresh: () => void
}

function Details({ user }: { user: UserDetail }): ReactNode {
  return (
    <dl className="admin-user-details">
      <dt>Họ và tên</dt><dd>{user.fullName || 'Chưa cập nhật'}</dd>
      <dt>Email</dt><dd>{user.email || 'Chưa cập nhật'}</dd>
      <dt>Số điện thoại</dt><dd>{user.phone || 'Chưa cập nhật'}</dd>
      <dt>Vai trò</dt><dd>{roleLabel(user.role)}</dd>
      <dt>Trạng thái</dt>
      <dd><Badge tone={user.active ? 'success' : 'error'}>{user.active ? 'Hoạt động' : 'Đã khóa'}</Badge></dd>
      <dt>Số đơn hàng</dt><dd>{user.orderCount}</dd>
      <dt>Ngày tạo</dt><dd>{new Date(user.createdAt).toLocaleString('vi-VN')}</dd>
      <dt>Cập nhật</dt><dd>{new Date(user.updatedAt).toLocaleString('vi-VN')}</dd>
    </dl>
  )
}

export function UserDialog({ id, currentId, onClose, onSaved, onRefresh }: Props): ReactNode {
  const load = useCallback((signal: AbortSignal): Promise<UserDetail> => getUser(id, signal), [id])
  const { data, error, missing, retry } = useRequest(load)
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState('')
  const ownAccount = id === currentId
  const action = data?.active ? 'Khóa' : 'Mở khóa'

  async function confirm(): Promise<void> {
    if (!data || ownAccount || pending) return
    setPending(true)
    try {
      await setUserActive(id, !data.active)
      onSaved(data.active ? 'Đã khóa tài khoản.' : 'Đã mở khóa tài khoản.')
    } catch (cause: unknown) {
      setFailure(userUpdateError(cause))
      setPending(false)
      onRefresh()
    }
  }

  function reload(): void {
    setFailure('')
    setConfirming(false)
    retry()
  }

  return (
    <Modal title="Chi tiết tài khoản" onClose={(): void => { if (!pending) onClose() }}>
      {error && <Status state="error" message={missing ? 'Không tìm thấy tài khoản.' : 'Không thể tải chi tiết tài khoản.'}
        onRetry={retry} />}
      {!data && !error && <Status state="loading" message="Đang tải tài khoản…" />}
      {data && (
        <div className="admin-user-dialog">
          <Details user={data} />
          {ownAccount && <Notice>Không thể khóa hoặc mở khóa tài khoản đang đăng nhập.</Notice>}
          {confirming && !failure && (
            <Notice tone="warning">Bạn muốn {action.toLowerCase()} tài khoản {data.email || data.fullName || id}?</Notice>
          )}
          {failure && <Notice tone="error">{failure}</Notice>}
          <div className="actions">
            {!confirming && (
              <Button disabled={ownAccount} onClick={(): void => setConfirming(true)}>{action} tài khoản</Button>
            )}
            {confirming && !failure && (
              <>
                <Button variant="outline" disabled={pending} onClick={(): void => setConfirming(false)}>Hủy</Button>
                <Button loading={pending} onClick={confirm}>Xác nhận {action.toLowerCase()}</Button>
              </>
            )}
            {failure && <Button onClick={reload}>Tải lại tài khoản</Button>}
          </div>
        </div>
      )}
    </Modal>
  )
}
