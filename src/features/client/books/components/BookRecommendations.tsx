import { useCallback } from 'react'
import type { ReactNode } from 'react'
import { Status } from '../../../../components/ui/Feedback'
import { useRequest } from '../../../../hooks/useRequest'
import { getBooks } from '../services/bookService'
import type { Book, Page } from '../services/bookService'
import { BookShelf } from './BookShelf'

export function BookRecommendations({ id, categoryId }: { id: number; categoryId: number }): ReactNode {
  const load = useCallback((signal: AbortSignal): Promise<Page<Book>> =>
    getBooks('categoryId=' + categoryId + '&size=6', signal), [categoryId])
  const { data, error, retry } = useRequest(load)
  if (error) return <Status state="error" message="Không thể tải sách cùng thể loại." onRetry={retry} />
  if (!data) return <Status state="loading" message="Đang tải sách cùng thể loại…" />
  const related = data.content.filter((item: Book): boolean => item.id !== id).slice(0, 5)
  return <BookShelf title="Sách cùng thể loại" books={related} more={'/?categoryId=' + categoryId} />
}
