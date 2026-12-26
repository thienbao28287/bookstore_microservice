import { faBookOpen, faCircleXmark, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons'
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBox, faChartLine, faUsers } from '../../../../assets/icons'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../../constants/routes'
import { Status } from '../../../../components/ui/Feedback'
import { formatPrice } from '../../../../utils/formatPrice'
import { statusLabel } from '../../../../utils/orderStatus'
import type { Statistics } from '../services/statisticsService'

interface MetricProps {
  label: string
  value: string | number
  icon: IconDefinition
}

function Metric({ label, value, icon }: MetricProps): ReactNode {
  return (
    <div className="card admin-metric">
      <span>{label}</span>
      <FontAwesomeIcon icon={icon} />
      <strong>{value}</strong>
    </div>
  )
}

type Day = Statistics['daily'][number]
interface ChartPoint {
  x: number
  y: number
  day: Day
}

function RevenueChart({ daily }: { daily: Day[] }): ReactNode {
  if (!daily.length) return <Status state="empty" message="Chưa có dữ liệu doanh thu." />
  const peak = Math.max(0, ...daily.map((day: Day): number => day.revenue))
  if (!peak) return <Status state="empty" message="Chưa phát sinh doanh thu trong khoảng ngày này." />
  const unit = 10 ** Math.max(0, Math.floor(Math.log10(peak / 3)))
  const step = Math.ceil(peak / (3 * unit)) * unit
  const points = daily.map((day: Day, index: number): ChartPoint => ({
    x: daily.length === 1 ? 50 : 100 * index / (daily.length - 1),
    y: 100 - 100 * day.revenue / (step * 3),
    day,
  }))
  const line = points.map((point: ChartPoint): string => point.x + ',' + point.y).join(' ')
  const tickCount = Math.min(daily.length, 7)
  const ticks = Array.from({ length: tickCount }, (_: unknown, index: number): ChartPoint =>
    points[Math.round(index * (daily.length - 1) / Math.max(1, tickCount - 1))]
  )

  return (
    <div className="revenue-chart">
      <div className="revenue-scale">
        {[3, 2, 1, 0].map((n: number): ReactNode => (
          <span key={n}>{step >= 1000000 ? step * n / 1000000 + ' tr' : formatPrice(step * n)}</span>
        ))}
      </div>
      <div className="revenue-plot">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon points={'0,100 ' + line + ' 100,100'} fill="var(--color-mint)" />
          <polyline points={line} fill="none" stroke="currentColor" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </svg>
        {points.map(({ x, y, day }: ChartPoint): ReactNode => (
          <span key={day.date} className="revenue-point" style={{ left: x + '%', top: y + '%' }}
            title={day.date + ' · ' + formatPrice(day.revenue)} />
        ))}
      </div>
      <div className="revenue-dates">
        {ticks.map(({ day }: ChartPoint): ReactNode => (
          <span key={day.date}>{day.date.slice(5).split('-').reverse().join('/')}</span>
        ))}
      </div>
      <ul className="sr-only">
        {daily.map((day: Day): ReactNode => <li key={day.date}>{day.date} {formatPrice(day.revenue)}</li>)}
      </ul>
    </div>
  )
}

const colors: Record<string, string> = {
  COMPLETED: 'var(--color-primary)',
  DELIVERED: 'var(--color-primary)',
  SHIPPING: 'var(--color-uplift)',
  CONFIRMED: 'var(--color-slate-green)',
  PENDING: 'var(--color-warning)',
  CANCELLED: 'var(--color-error)',
}

interface Segment {
  status: string
  count: number
  color: string
  slice: string
}

function OrderChart({ counts }: { counts: Statistics['statusCounts'] }): ReactNode {
  const entries = Object.entries(counts).filter(([, count]: [string, number]): boolean => count > 0)
  const total = entries.reduce((sum: number, [, count]: [string, number]): number => sum + count, 0)
  if (!total) return <Status state="empty" message="Chưa có đơn hàng trong khoảng ngày này." />
  let end = 0
  const segments = entries.map(([status, count]: [string, number]): Segment => {
    const start = end
    end += count
    const color = colors[status] ?? 'var(--color-text-muted)'
    return { status, count, color, slice: color + ' ' + start / total * 100 + '% ' + end / total * 100 + '%' }
  })
  return (
    <div className="order-chart">
      <div className="order-ring" aria-hidden="true"
        style={{ background: 'conic-gradient(' + segments.map((item: Segment): string => item.slice).join(', ') + ')' }} />
      <ul>
        {segments.map(({ status, count, color }: Segment): ReactNode => (
          <li key={status}><span style={{ background: color }} />{statusLabel(status)}<strong>{count}</strong></li>
        ))}
      </ul>
    </div>
  )
}

export function DashboardReport({ report }: { report: Statistics }): ReactNode {
  return (
    <div className="admin-report">
      <div className="admin-metrics">
        <Metric label="Doanh thu" value={formatPrice(report.revenue)} icon={faChartLine} />
        <Metric label="Đơn hàng" value={report.totalOrders} icon={faBox} />
        <Metric label="Sách đã bán" value={report.booksSold} icon={faBookOpen} />
        <Metric label="Khách hàng mới" value={report.newCustomers} icon={faUsers} />
      </div>
      <section className="card">
        <h2>Doanh thu theo ngày</h2>
        <RevenueChart daily={report.daily} />
      </section>
      <section className="card">
        <h2>Trạng thái đơn hàng</h2>
        <OrderChart counts={report.statusCounts} />
      </section>
      <section className="card">
        <h2>Sách bán chạy</h2>
        {report.topBooks.length ? (
          <table className="admin-books">
            <thead><tr><th>Tên sách</th><th>Đã bán</th><th>Doanh thu</th></tr></thead>
            <tbody>
              {report.topBooks.map((book: Statistics['topBooks'][number]): ReactNode => (
                <tr key={book.bookId ?? book.title}>
                  <td title={book.title}>{book.title}</td><td>{book.quantity}</td><td>{formatPrice(book.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Status state="empty" message="Chưa có sách bán chạy." />}
      </section>
      <section className="card admin-stock">
        <h2>Tình trạng tồn kho</h2>
        <p><FontAwesomeIcon icon={faTriangleExclamation} /> Sắp hết hàng <strong>{report.lowStock}</strong></p>
        <p><FontAwesomeIcon icon={faCircleXmark} /> Hết hàng <strong>{report.outOfStock}</strong></p>
        <Link to={ROUTES.ADMIN_INVENTORY}>Xem tồn kho →</Link>
      </section>
    </div>
  )
}
