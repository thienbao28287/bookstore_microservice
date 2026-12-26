import { faStar } from '@fortawesome/free-solid-svg-icons'
import { faStar as faStarOutline } from '@fortawesome/free-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Notice } from '../../../../components/ui/Feedback'
import { RadioGroup, RadioGroupItem } from '../../../../components/ui/RadioGroup'
import { submitReview } from '../services/bookService'
import type { Review } from '../services/bookService'

const contentLimit = 2000
const reviewSchema = z.object({
  rating: z.number().int().min(1, 'Vui lòng chọn số sao').max(5),
  content: z.string().max(contentLimit, 'Nội dung tối đa 2.000 ký tự'),
})
type ReviewValues = z.infer<typeof reviewSchema>

interface ReviewFormProps {
  bookId: number
  existing: Review | null
  onSubmitted: (review: Review) => void
}

export function ReviewForm({ bookId, existing, onSubmitted }: ReviewFormProps): ReactNode {
  const { control, register, setValue, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<ReviewValues>({
      resolver: zodResolver(reviewSchema),
      defaultValues: { rating: existing?.rating ?? 0, content: existing?.content ?? '' },
    })
  const [rating, content] = useWatch({ control, name: ['rating', 'content'] })

  async function submit(values: ReviewValues): Promise<void> {
    if (isSubmitting) return
    try {
      const review = await submitReview(bookId, values.rating, values.content)
      onSubmitted(review)
    } catch {
      setError('root', { message: 'Không thể gửi đánh giá. Vui lòng thử lại.' })
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit(submit)}>
      <h2 id="review-heading">Đánh giá của bạn</h2>
      <div className="review-rating">
        <RadioGroup className="review-stars" labelledBy="review-heading" value={String(rating)}
          onChange={(value: string): void => setValue('rating', Number(value), { shouldValidate: true })}>
          {[1, 2, 3, 4, 5].map((star: number): ReactNode => (
            <RadioGroupItem key={star} value={String(star)} disabled={isSubmitting}>
              <FontAwesomeIcon icon={star <= rating ? faStar : faStarOutline} />
              <span className="sr-only">{star} sao</span>
            </RadioGroupItem>
          ))}
        </RadioGroup>
        <span>{rating}/5</span>
      </div>
      <textarea className="field-control" rows={4} maxLength={contentLimit} disabled={isSubmitting}
        placeholder="Chia sẻ cảm nhận của bạn về cuốn sách (tùy chọn)"
        aria-label="Cảm nhận về cuốn sách (tùy chọn)" {...register('content')} />
      {errors.content && <p className="field-error" role="alert">{errors.content.message}</p>}
      {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
      <div className="review-footer">
        <small>{content.length}/2.000</small>
        <Button type="submit" loading={isSubmitting} disabled={!rating}>
          {existing ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}
        </Button>
      </div>
    </form>
  )
}
