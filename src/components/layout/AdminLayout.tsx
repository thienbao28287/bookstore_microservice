import { useState } from 'react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { Button } from '../ui/Button'
import type { MenuItem } from './StoreLayout'

interface AdminLayoutProps {
  title: string
  links: MenuItem[]
  actions?: ReactNode
  children: ReactNode
}

export function AdminLayout({ title, links, actions, children }: AdminLayoutProps): ReactNode {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <strong>Bookstore Admin</strong>
        <div className="menu-toggle">
          <Button variant="light-outline" expanded={expanded} onClick={(): void => setExpanded(!expanded)}>
            {expanded ? 'Close menu' : 'Menu'}
          </Button>
        </div>
        <nav aria-label="Administration" className={expanded ? 'admin-links menu-open' : 'admin-links'}>
          {links.map((link: MenuItem): ReactNode => (
            <NavLink key={link.path} to={link.path} end onClick={(): void => setExpanded(false)}>{link.label}</NavLink>
          ))}
        </nav>
      </aside>
      <div className="admin-body">
        <header className="admin-header">
          <h2>{title}</h2>
          {actions}
        </header>
        {children}
      </div>
    </div>
  )
}
