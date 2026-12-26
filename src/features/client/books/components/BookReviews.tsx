import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar } from '@fortawesome/free-solid-svg-icons'
import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import type { RootState } from '../../../../app/store'
import { Notice, Status } from '../../../../components/ui/Feedback'
import { Pagination } from '../../../../components/ui/Pagination'
import { ROUTES } from '../../../../constants/routes'
import { useRequest } from '../../../../hooks/useRequest'
import { getReviewEligibility, getReviews } from '../services/bookService'
import type { Review, ReviewEligibility } from '../services/bookService'
import { ReviewForm } from './ReviewForm'

interface BookReviewsProps {
  bookId: number
  onCountChange: (count: number) => void
}

export function BookReviews({ bookId, onCountChange }: BookReviewsProps): ReactNode {
  const userId = useSelector((state: RootState) => state.auth.user?.id)
  const [page, setPage] = useState(1)
  const [submitted, setSubmitted] = useState<Review | null>(null)
  const load = useCallback((signal: AbortSignal): ReturnType<typeof getReviews> =>
    getReviews(bookId, page - 1, signal), [bookId, page])
  const loadEligibility = useCallback((signal: AbortSignal): Promise<ReviewEligibility | null> =>
    userId === undefined ? Promise.resolve(null) : getReviewEligibility(bookId, signal), [bookId, userId])
  const eligibility = useRequest(loadEligibility)
  const result = useRequest(load)
  const data = result.data?.reviews
  const count = result.data?.summary.count

  useEffect((): void => {
    if (count !== undefined) onCountChange(count)
  }, [count, onCountChange])

  function handleSubmitted(review: Review): void {
    setSubmitted(review)
    setPage(1)
    result.retry()
  }

  return (
    <section className="book-reviews">
      {userId === undefined ? (
        <p><Link to={ROUTES.LOGIN} state={{ from: ROUTES.book(bookId) + '?tab=reviews' }}>Đăng nhập</Link> để đánh giá sách.</p>
      ) : submitted ? (
        <Notice tone="success">Đã gửi đánh giá của bạn.</Notice>
      ) : eligibility.error ? (
        <Status state="error" message="Không thể kiểm tra quyền đánh giá." onRetry={eligibility.retry} />
      ) : !eligibility.data ? (
        <Status state="loading" message="Đang kiểm tra quyền đánh giá…" />
      ) : eligibility.data.eligible ? (
        <ReviewForm bookId={bookId} existing={eligibility.data.existing} onSubmitted={handleSubmitted} />
      ) : (
        <Notice>{eligibility.data.reason || 'Bạn hiện chưa đủ điều kiện đánh giá sách này.'}</Notice>
      )}
      {result.error && <Status state="error" message="Không thể tải đánh giá." onRetry={result.retry} />}
      {!data && !result.error && <Status state="loading" message="Đang tải đánh giá…" />}
      {data?.content.length === 0 && <p className="review-empty">Chưa có đánh giá nào.</p>}
      {data?.content.map((review: Review): ReactNode => (
        <article key={review.id} className="cart-line">
          <strong>{review.reviewerName} · {review.rating}/5 <FontAwesomeIcon icon={faStar} /></strong>
          <p>{review.content}</p>
        </article>
      ))}
      {data && <Pagination page={page} pageCount={data.totalPages} onChange={setPage} />}
    </section>
  )
}
