import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Status } from '../../components/ui/Feedback'
import { DashboardControls } from '../../features/admin/dashboard/components/DashboardControls'
import { DashboardReport } from '../../features/admin/dashboard/components/DashboardReport'
import { getStatistics } from '../../features/admin/dashboard/services/statisticsService'
import type { DateRange, Statistics } from '../../features/admin/dashboard/services/statisticsService'
import { useRequest } from '../../hooks/useRequest'

export function AdminPage(): ReactNode {
  const [range, setRange] = useState<DateRange | null>(null)
  const load = useCallback((signal: AbortSignal): Promise<Statistics> => getStatistics(range, signal), [range])
  const { data, error, retry } = useRequest(load)

  return (
    <AdminLayout title="Tổng quan" actions={<DashboardControls range={range ?? data} onApply={setRange} />}>
      {error && <Status state="error" message="Không thể tải báo cáo thống kê." onRetry={retry} />}
      {!data && !error && <Status state="loading" message="Đang tải báo cáo…" />}
      {data && <DashboardReport report={data} />}
    </AdminLayout>
  )
}
