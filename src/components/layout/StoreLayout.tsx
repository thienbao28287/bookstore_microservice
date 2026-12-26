import { faXmark } from '../../assets/icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars } from '@fortawesome/free-solid-svg-icons'
import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../ui/Button";

export interface MenuItem {
  label: string;
  path: string;
}

interface StoreLayoutProps {
  brand: ReactNode;
  homePath: string;
  links: MenuItem[];
  footerLinks: MenuItem[];
  actions?: ReactNode;
  search?: ReactNode;
  categories?: ReactNode;
  children: ReactNode;
}

export function StoreLayout({
  brand,
  homePath,
  links,
  footerLinks,
  actions,
  search,
  categories,
  children,
}: StoreLayoutProps): ReactNode {
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();

  function closeMenu(): void {
    setExpanded(false);
  }

  return (
    <div className="store-layout">
      <header className="store-header">
        <Link className="store-brand" to={homePath} onClick={closeMenu}>
          {brand}
        </Link>
        {search}
        <div className="menu-toggle">
          <Button
            variant="outline"
            label={expanded ? "Đóng menu" : "Menu"}
            expanded={expanded}
            onClick={(): void => setExpanded(!expanded)}
          >
            <FontAwesomeIcon icon={expanded ? faXmark : faBars} />
            <span>{expanded ? "Đóng menu" : "Menu"}</span>
          </Button>
        </div>
        <nav
          aria-label="Nhà sách"
          className={expanded ? "store-links menu-open" : "store-links"}
        >
          {categories}
          {links.map(
            (link: MenuItem): ReactNode => (
              <Link
                key={link.path}
                to={link.path}
                aria-current={location.pathname + location.search === link.path ? "page" : undefined}
                onClick={closeMenu}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>
        {actions}
      </header>
      <div className="store-body">{children}</div>
      <footer className="store-footer">
        <strong>{brand}</strong>
        {footerLinks.map(
          (link: MenuItem): ReactNode => (
            <Link key={link.path} to={link.path}>
              {link.label}
            </Link>
          ),
        )}
      </footer>
    </div>
  );
}
