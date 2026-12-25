import type { ReactNode } from 'react'
import { Button } from '../../../components/ui/Button'
import { Badge, Card } from '../../../components/ui/Surfaces'
import { formatPrice } from '../../../utils/formatPrice'

export interface Book {
  id: number
  title: string
  author: string
  price: number
  listPrice?: number
  imageUrl?: string
  stock: number
  averageRating: number
  reviewCount: number
}

interface BookCardProps {
  book: Book
  onView: (book: Book) => void
  favorite: boolean
  onFavorite: (id: number) => void
  onAdd: (book: Book) => void
  adding?: boolean
}

export function BookCard({ book, onView, favorite, onFavorite, onAdd, adding }: BookCardProps): ReactNode {
  return (
    <Card>
      <div className="book-card">
        <button type="button" className="cover-link" aria-label={'View ' + book.title} onClick={(): void => onView(book)}>
          {book.imageUrl
            ? <img className="book-cover" src={book.imageUrl} alt={book.title} />
            : <span className="cover-fallback">{book.title}</span>}
        </button>
        <div className="book-card-info">
          <button type="button" className="book-title" onClick={(): void => onView(book)}>{book.title}</button>
          <p className="book-author">{book.author}</p>
          <p className="book-rating">
            {book.reviewCount > 0 ? '★ ' + book.averageRating + ' (' + book.reviewCount + ')' : 'No reviews yet'}
          </p>
          <div className="book-price">
            <strong>{formatPrice(book.price)}</strong>
            {book.listPrice !== undefined && book.listPrice > book.price && <del>{formatPrice(book.listPrice)}</del>}
          </div>
          <Badge tone={book.stock > 0 ? 'success' : 'warning'}>{book.stock > 0 ? 'In stock' : 'Out of stock'}</Badge>
        </div>
        <div className="book-actions">
          <Button disabled={book.stock <= 0} loading={adding} onClick={(): void => onAdd(book)}>Add to cart</Button>
          <Button variant="outline" label={'Favorite ' + book.title} pressed={favorite}
            onClick={(): void => onFavorite(book.id)}>{favorite ? '♥' : '♡'}</Button>
        </div>
      </div>
    </Card>
  )
}
