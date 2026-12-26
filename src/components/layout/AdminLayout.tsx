import { useState } from 'react'
import type { ReactNode } from 'react'
import { faBook, faBox, faChartLine, faRightFromBracket, faUserOutline, faUsers } from '../../assets/icons'
import { faBoxesStacked, faList, faTag } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import logo from '../../assets/images/badun-logo.webp'
import { ROUTES } from '../../constants/routes'
import { logout } from '../../features/client/auth/services/authService'
import { Button } from '../ui/Button'
import { AccountMenu } from './AccountMenu'

const links = [
  { label: 'Tổng quan', icon: faChartLine, path: ROUTES.ADMIN },
  { label: 'Danh mục', icon: faList, path: ROUTES.ADMIN_CATEGORIES },
  { label: 'Sách', icon: faBook, path: ROUTES.ADMIN_BOOKS },
  { label: 'Tồn kho', icon: faBoxesStacked, path: ROUTES.ADMIN_INVENTORY },
  { label: 'Đơn hàng', icon: faBox, path: ROUTES.ADMIN_ORDERS },
  { label: 'Khuyến mãi', icon: faTag, path: ROUTES.ADMIN_PROMOTIONS },
  { label: 'Người dùng', icon: faUsers, path: ROUTES.ADMIN_USERS },
]

interface AdminLayoutProps {
  title: string
  actions?: ReactNode
  children: ReactNode
}

export function AdminLayout({ title, actions, children }: AdminLayoutProps): ReactNode {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)

  async function handleLogout(): Promise<void> {
    try {
      await logout()
    } catch {
      navigate(ROUTES.LOGIN, { replace: true, state: 'logoutError' })
    }
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to={ROUTES.ADMIN}>
          <img src={logo} alt="BaDun" />
        </Link>
        <div className="menu-toggle">
          <Button variant="light-outline" expanded={expanded} onClick={(): void => setExpanded(!expanded)}>
            {expanded ? 'Đóng menu' : 'Menu'}
          </Button>
        </div>
        <nav aria-label="Quản trị" className={expanded ? 'admin-links menu-open' : 'admin-links'}>
          {links.map(({ label, icon, path }: typeof links[number]): ReactNode => {
            const content = <><FontAwesomeIcon icon={icon} fixedWidth />{label}</>
            return path ? (
              <NavLink key={label} to={path} end onClick={(): void => setExpanded(false)}>{content}</NavLink>
            ) : (
              <button key={label} type="button" disabled title="Đang trong quá trình hoàn thiện">{content}</button>
            )
          })}
          <button type="button" className="admin-logout" onClick={handleLogout}>
            <FontAwesomeIcon icon={faRightFromBracket} fixedWidth /> Đăng xuất
          </button>
        </nav>
      </aside>
      <main className="admin-body">
        <header className="admin-header">
          <h1>{title}</h1>
          <div className="admin-controls">
            {actions}
            <AccountMenu icon={<FontAwesomeIcon icon={faUserOutline} />} onLogout={handleLogout} />
          </div>
        </header>
        {children}
      </main>
    </div>
  )
}
