import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight } from '@fortawesome/free-solid-svg-icons'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BookCard } from './BookCard'
import type { Book } from '../services/bookService'

interface ShelfProps {
  title: string
  books: Book[]
  more?: string
}

export function BookShelf({ title, books, more }: ShelfProps): ReactNode {
  if (!books.length) return null
  return (
    <section className="book-shelf">
      <div className="shelf-heading">
        <h2>{title}</h2>
        {more && <Link to={more} aria-label={'Xem tất cả ' + title}>Xem tất cả <FontAwesomeIcon icon={faArrowRight} /></Link>}
      </div>
      <div className="book-grid">
        {books.map((book: Book): ReactNode => <BookCard key={book.id} book={book} />)}
      </div>
    </section>
  )
}
