import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Button } from '../ui/Button'

export interface MenuItem {
  label: string
  path: string
}

interface StoreLayoutProps {
  brand: string
  homePath: string
  links: MenuItem[]
  footerLinks: MenuItem[]
  actions?: ReactNode
  children: ReactNode
}

export function StoreLayout({ brand, homePath, links, footerLinks, actions, children }: StoreLayoutProps): ReactNode {
  const [expanded, setExpanded] = useState(false)

  function closeMenu(): void {
    setExpanded(false)
  }

  return (
    <div className="store-layout">
      <header className="store-header">
        <Link className="store-brand" to={homePath} onClick={closeMenu}>{brand}</Link>
        <div className="menu-toggle">
          <Button variant="outline" expanded={expanded} onClick={(): void => setExpanded(!expanded)}>
            {expanded ? 'Close menu' : 'Menu'}
          </Button>
        </div>
        <nav aria-label="Store" className={expanded ? 'store-links menu-open' : 'store-links'}>
          {links.map((link: MenuItem): ReactNode => (
            <NavLink key={link.path} to={link.path} end onClick={closeMenu}>{link.label}</NavLink>
          ))}
        </nav>
        {actions}
      </header>
      <div className="store-body">{children}</div>
      <footer className="store-footer">
        <strong>{brand}</strong>
        {footerLinks.map((link: MenuItem): ReactNode => (
          <Link key={link.path} to={link.path}>{link.label}</Link>
        ))}
      </footer>
    </div>
  )
}
