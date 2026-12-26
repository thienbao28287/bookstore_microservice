import { faBook, faBox, faChartLine, faUsers } from '../../assets/icons'
import { faBoxesStacked, faList, faTag } from '@fortawesome/free-solid-svg-icons'
import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Status } from '../../components/ui/Feedback'
import { ROUTES } from '../../constants/routes'
import { DashboardControls } from '../../features/admin/dashboard/components/DashboardControls'
import { DashboardReport } from '../../features/admin/dashboard/components/DashboardReport'
import { getStatistics } from '../../features/admin/dashboard/services/statisticsService'
import type { DateRange, Statistics } from '../../features/admin/dashboard/services/statisticsService'
import { logout } from '../../features/client/auth/services/authService'
import { useRequest } from '../../hooks/useRequest'

const links = [
  { label: 'Tổng quan', icon: faChartLine, path: ROUTES.ADMIN },
  { label: 'Danh mục', icon: faList },
  { label: 'Sách', icon: faBook },
  { label: 'Tồn kho', icon: faBoxesStacked },
  { label: 'Đơn hàng', icon: faBox },
  { label: 'Khuyến mãi', icon: faTag },
  { label: 'Người dùng', icon: faUsers },
]

export function AdminPage(): ReactNode {
  const navigate = useNavigate()
  const [range, setRange] = useState<DateRange | null>(null)
  const load = useCallback((signal: AbortSignal): Promise<Statistics> => getStatistics(range, signal), [range])
  const { data, error, retry } = useRequest(load)

  async function handleLogout(): Promise<void> {
    try {
      await logout()
    } catch {
      navigate(ROUTES.LOGIN, { replace: true, state: 'logoutError' })
    }
  }

  return (
    <AdminLayout title="Tổng quan" links={links} onLogout={handleLogout}
      actions={<DashboardControls range={range ?? data} onApply={setRange} onLogout={handleLogout} />}>
      {error && <Status state="error" message="Không thể tải báo cáo thống kê." onRetry={retry} />}
      {!data && !error && <Status state="loading" message="Đang tải báo cáo…" />}
      {data && <DashboardReport report={data} />}
    </AdminLayout>
  )
}
