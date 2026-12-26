import { useState } from 'react'
import type { ReactNode } from 'react'
import { faRightFromBracket } from '../../assets/icons'
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Link, NavLink } from 'react-router-dom'
import logo from '../../assets/images/badun-logo.webp'
import { ROUTES } from '../../constants/routes'
import { Button } from '../ui/Button'

interface AdminLink {
  label: string
  icon: IconDefinition
  path?: string
}

interface AdminLayoutProps {
  title: string
  links: AdminLink[]
  actions?: ReactNode
  onLogout: () => Promise<void>
  children: ReactNode
}

export function AdminLayout({ title, links, actions, onLogout, children }: AdminLayoutProps): ReactNode {
  const [expanded, setExpanded] = useState(false)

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
          {links.map(({ label, icon, path }: AdminLink): ReactNode => {
            const content = <><FontAwesomeIcon icon={icon} fixedWidth />{label}</>
            return path ? (
              <NavLink key={label} to={path} end onClick={(): void => setExpanded(false)}>{content}</NavLink>
            ) : (
              <button key={label} type="button" disabled title="Đang trong quá trình hoàn thiện">{content}</button>
            )
          })}
          <button type="button" className="admin-logout" onClick={onLogout}>
            <FontAwesomeIcon icon={faRightFromBracket} fixedWidth /> Đăng xuất
          </button>
        </nav>
      </aside>
      <main className="admin-body">
        <header className="admin-header">
          <h1>{title}</h1>
          {actions}
        </header>
        {children}
      </main>
    </div>
  )
}
