import { faChevronLeft, faChevronRight } from '../../assets/icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEllipsis } from '@fortawesome/free-solid-svg-icons'
import type { ReactNode } from 'react'

// Adapted from https://ui.shadcn.com/docs/components/base/pagination
interface PaginationProps {
  page: number
  pageCount: number
  onChange: (page: number) => void
}

interface PaginationItemProps {
  children: ReactNode
  compactHidden?: boolean
}

function PaginationItem({ children, compactHidden }: PaginationItemProps): ReactNode {
  return (
    <li data-slot="pagination-item" className={compactHidden ? 'pagination-extra' : undefined}>
      {children}
    </li>
  )
}

function PaginationEllipsis(): ReactNode {
  return (
    <PaginationItem compactHidden>
      <span data-slot="pagination-ellipsis" aria-hidden="true"><FontAwesomeIcon icon={faEllipsis} /></span>
      <span className="sr-only">Các trang khác</span>
    </PaginationItem>
  )
}

interface PaginationLinkProps {
  children: ReactNode
  label: string
  active?: boolean
  disabled?: boolean
  onClick: () => void
}

function PaginationLink({ children, label, active, disabled, onClick }: PaginationLinkProps): ReactNode {
  return (
    <button
      type="button"
      data-slot="pagination-link"
      data-active={active}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

export function Pagination({ page, pageCount, onChange }: PaginationProps): ReactNode {
  if (pageCount <= 1) return null

  let start = 1
  let end = pageCount
  if (pageCount > 7) {
    if (page <= 4) {
      end = 5
    } else if (page >= pageCount - 3) {
      start = pageCount - 4
    } else {
      start = page - 1
      end = page + 1
    }
  }
  const pages: number[] = []
  for (let number = start; number <= end; number++) {
    pages.push(number)
  }

  function renderPage(number: number): ReactNode {
    const active = number === page
    const extra = number < page - 1 || number > page + 1
    return (
      <PaginationItem key={number} compactHidden={extra}>
        <PaginationLink label={'Trang ' + number} active={active} onClick={(): void => {
          if (!active) onChange(number)
        }}>
          {number}
        </PaginationLink>
      </PaginationItem>
    )
  }

  return (
    <nav className="pagination" aria-label="Phân trang" data-slot="pagination">
      <span className="sr-only" aria-live="polite">Trang {page} / {pageCount}</span>
      <ul data-slot="pagination-content">
        <PaginationItem>
          <PaginationLink label="Trang trước" disabled={page <= 1}
            onClick={(): void => onChange(page - 1)}>
            <FontAwesomeIcon icon={faChevronLeft} />
            <span className="pagination-text">Trước</span>
          </PaginationLink>
        </PaginationItem>
        {start > 1 && renderPage(1)}
        {start > 1 && <PaginationEllipsis />}
        {pages.map(renderPage)}
        {end < pageCount && <PaginationEllipsis />}
        {end < pageCount && renderPage(pageCount)}
        <PaginationItem>
          <PaginationLink label="Trang sau" disabled={page >= pageCount}
            onClick={(): void => onChange(page + 1)}>
            <span className="pagination-text">Sau</span>
            <FontAwesomeIcon icon={faChevronRight} />
          </PaginationLink>
        </PaginationItem>
      </ul>
    </nav>
  )
}
