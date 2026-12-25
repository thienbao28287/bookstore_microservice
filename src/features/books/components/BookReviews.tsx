import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar } from '@fortawesome/free-solid-svg-icons'
import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { Status } from '../../../components/ui/Feedback'
import { Pagination } from '../../../components/ui/Pagination'
import { useRequest } from '../../../hooks/useRequest'
import { getReviews } from '../services/bookService'
import type { Page, Review } from '../services/bookService'

export function BookReviews({ bookId }: { bookId: number }): ReactNode {
  const [page, setPage] = useState(1)
  const load = useCallback((signal: AbortSignal): Promise<Page<Review>> =>
    getReviews(bookId, page - 1, signal), [bookId, page])
  const { data, error, retry } = useRequest(load)
  if (error) return <Status state="error" message="Không thể tải đánh giá." onRetry={retry} />
  if (!data) return <Status state="loading" message="Đang tải đánh giá…" />
  if (!data.content.length) return <Status state="empty" message="Chưa có đánh giá." />

  return (
    <>
      {data.content.map((review: Review): ReactNode => (
        <article key={review.id} className="cart-line">
          <strong>{review.reviewerName} · {review.rating}/5 <FontAwesomeIcon icon={faStar} /></strong>
          <p>{review.content}</p>
        </article>
      ))}
      <Pagination page={page} pageCount={data.totalPages} onChange={setPage} />
    </>
  )
}
