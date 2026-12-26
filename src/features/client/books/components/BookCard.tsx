import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar, faHeart } from '@fortawesome/free-solid-svg-icons'
import { faHeart as faHeartOutline } from '@fortawesome/free-regular-svg-icons'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../../constants/routes'
import { Button } from '../../../../components/ui/Button'
import { Badge, Card } from '../../../../components/ui/Surfaces'
import { formatPrice } from '../../../../utils/formatPrice'
import type { Book } from '../services/bookService'
export type { Book } from '../services/bookService'

export function BookCover({ book }: { book: Pick<Book, 'imageUrl' | 'title'> }): ReactNode {
  const [broken, setBroken] = useState(false)
  if (!book.imageUrl || broken) return <span className="cover-fallback">{book.title}</span>
  return <img className="book-cover" src={book.imageUrl} alt={book.title}
    onError={(): void => setBroken(true)} />
}

interface BookCardProps {
  book: Book
  onView?: (book: Book) => void
  favorite?: boolean
  onFavorite?: (id: number) => void
  onAdd?: (book: Book) => void
  adding?: boolean
}

export function BookCard({ book, onView, favorite, onFavorite, onAdd, adding }: BookCardProps): ReactNode {
  const cover = <BookCover book={book} />
  const view = (): void => onView?.(book)
  return (
    <Card>
      <div className="book-card">
        {onView
          ? <button type="button" className="cover-link" onClick={view}>{cover}</button>
          : <Link className="cover-link" to={ROUTES.book(book.id)}>{cover}</Link>}
        <div className="book-card-info">
          {onView
            ? <button type="button" className="book-title" onClick={view}>{book.title}</button>
            : <Link className="book-title" to={ROUTES.book(book.id)}>{book.title}</Link>}
          <p className="book-author">{book.author}</p>
          {book.reviewCount > 0 && <p className="book-rating"><FontAwesomeIcon icon={faStar} /> {book.averageRating} ({book.reviewCount})</p>}
          <div className="book-price">
            <strong>{formatPrice(book.price)}</strong>
            {book.listPrice != null && book.listPrice > book.price && <del>{formatPrice(book.listPrice)}</del>}
          </div>
          {book.stock <= 0 && <Badge tone="warning">Hết hàng</Badge>}
        </div>
        {onAdd && onFavorite && (
          <div className="book-actions">
            <Button disabled={book.stock <= 0} loading={adding} onClick={(): void => onAdd(book)}>Thêm vào giỏ</Button>
            <Button variant="outline" label={'Yêu thích ' + book.title} pressed={favorite}
              onClick={(): void => onFavorite(book.id)}><FontAwesomeIcon icon={favorite ? faHeart : faHeartOutline} /></Button>
          </div>
        )}
      </div>
    </Card>
  )
}
