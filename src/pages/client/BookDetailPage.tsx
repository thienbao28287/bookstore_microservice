import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Status } from '../../components/ui/Feedback'
import { Badge, Card } from '../../components/ui/Surfaces'
import { ROUTES } from '../../constants/routes'
import { BookActions } from '../../features/client/books/components/BookActions'
import type { CartFeedback } from '../../features/client/books/components/BookActions'
import { BookCover } from '../../features/client/books/components/BookCard'
import { BookRecommendations } from '../../features/client/books/components/BookRecommendations'
import { BookReviews } from '../../features/client/books/components/BookReviews'
import { BookShelf } from '../../features/client/books/components/BookShelf'
import { getBook } from '../../features/client/books/services/bookService'
import type { Book, BookDetail } from '../../features/client/books/services/bookService'
import { useRequest } from '../../hooks/useRequest'
import { formatPrice } from '../../utils/formatPrice'

let recentlyViewed: Book[] = []

interface DetailProps {
  favoritesVersion: number
  onCart: (feedback: CartFeedback) => void
}

function Details({ book, favoritesVersion, onCart }: DetailProps & { book: BookDetail }): ReactNode {
  const [params] = useSearchParams()
  const [reviews, setReviews] = useState(params.get('tab') === 'reviews')
  const [reviewCount, setReviewCount] = useState(book.reviewCount)
  const [recent] = useState((): Book[] =>
    [book, ...recentlyViewed.filter((item: Book): boolean => item.id !== book.id)].slice(0, 5))
  useEffect((): void => {
    recentlyViewed = recent
  }, [recent])

  const fields = [
    ['ISBN', book.isbn], ['Nhà xuất bản', book.publisher], ['Năm xuất bản', book.publishedYear],
    ['Số trang', book.pages], ['Kích thước', book.dimensions], ['Độ tuổi', book.ageGroup],
  ]
  const available = book.status === 'ACTIVE' && book.stock > 0
  return (
    <main className="book-details">
      <nav className="book-path" aria-label="Đường dẫn">
        <Link to={ROUTES.HOME}>Trang chủ</Link>
        {book.categoryId && book.categoryName && (
          <> / <Link to={'/?categoryId=' + book.categoryId}>{book.categoryName}</Link></>
        )}
        {' / ' + book.title}
      </nav>
      <section className="hero-layout detail-info">
        <div className="detail-cover"><BookCover book={book} /></div>
        <div className="book-options">
          <h1 className="text-jumbo">{book.title}</h1>
          <p className="text-body-large">{book.author}</p>
          <div className="book-price">
            <strong className="text-hero">{formatPrice(book.price)}</strong>
            {book.listPrice != null && book.listPrice > book.price && <del>{formatPrice(book.listPrice)}</del>}
            <Badge tone={available ? 'success' : 'warning'}>
              {available ? 'Còn ' + book.stock + ' cuốn' : 'Hết hàng'}
            </Badge>
          </div>
          <dl className="book-specs">
            {fields.map(([label, value]): ReactNode => value ? (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ) : null)}
          </dl>
          <BookActions key={favoritesVersion} book={book} onCart={onCart} />
        </div>
      </section>
      <section className="detail-notes">
        <Card>
          <div className="actions">
            <Button variant={reviews ? 'outline' : 'primary'} pressed={!reviews}
              onClick={(): void => setReviews(false)}>Thông tin chi tiết</Button>
            <Button variant={reviews ? 'primary' : 'outline'} pressed={reviews}
              onClick={(): void => setReviews(true)}>Đánh giá ({reviewCount})</Button>
          </div>
          {reviews ? <BookReviews bookId={book.id} onCountChange={setReviewCount} /> : (
            <p className="book-description">{book.description || 'Chưa có mô tả cho sách này.'}</p>
          )}
        </Card>
        {book.sameAuthor.length > 0 && (
          <Card>
            <h2>Sách cùng tác giả</h2>
            {book.sameAuthor.map((item: Book): ReactNode => (
              <Link key={item.id} className="author-book" to={ROUTES.book(item.id)}>
                <BookCover book={item} />
                <div><strong>{item.title}</strong><p>{formatPrice(item.price)}</p></div>
              </Link>
            ))}
          </Card>
        )}
      </section>
      {book.categoryId && <BookRecommendations id={book.id} categoryId={book.categoryId} />}
      <BookShelf title="Sản phẩm đã xem" books={recent} />
    </main>
  )
}

export function BookDetailPage({ id, favoritesVersion, onCart }: DetailProps & { id: string }): ReactNode {
  const bookId = Number(id)
  const valid = Number.isSafeInteger(bookId) && bookId > 0 && /^\d+$/.test(id)
  const load = useCallback((signal: AbortSignal): Promise<BookDetail> =>
    valid ? getBook(bookId, signal) : Promise.reject(new Error('Mã sách không hợp lệ')), [bookId, valid])
  const { data, error, missing, retry } = useRequest(load)
  if (!valid || missing) return <Status state="empty" message="Không tìm thấy sách." />
  if (error) return <Status state="error" message="Không thể tải thông tin sách." onRetry={retry} />
  if (!data) return <Status state="loading" message="Đang tải sách…" />
  return <Details book={data} favoritesVersion={favoritesVersion} onCart={onCart} />
}
