import { useCallback } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Status } from '../../../../components/ui/Feedback'
import { useRequest } from '../../../../hooks/useRequest'
import { getBooks, getCollectionBooks } from '../services/bookService'
import type { Book, Category, Page } from '../services/bookService'
import { BookBanner } from './BookBanner'
import { BookShelf } from './BookShelf'

interface HomeShelvesProps {
  categories: Category[]
  collections: Category[]
}

function loadNewBooks(signal: AbortSignal): Promise<Page<Book>> {
  return getBooks('sort=newest&size=5', signal)
}

function Shelf({ item, collection = false }: { item: Category; collection?: boolean }): ReactNode {
  const load = useCallback((signal: AbortSignal): Promise<Page<Book>> => collection
    ? getCollectionBooks(item.id, 0, 5, signal)
    : getBooks('categoryId=' + item.id + '&size=5', signal), [item.id, collection])
  const { data, error, retry } = useRequest(load)
  if (error) return <Status state="error" message={'Không thể tải ' + item.name} onRetry={retry} />
  if (!data) return <Status state="loading" message={'Đang tải ' + item.name + '…'} />
  const more = collection ? '/?collection=' + item.id : '/?categoryId=' + item.id
  return <BookShelf title={item.name} books={data.content} more={more} />
}

export function HomeShelves({ categories, collections }: HomeShelvesProps): ReactNode {
  const newest = useRequest(loadNewBooks)
  const bestSellers = collections.find((item: Category): boolean => item.slug === 'ban-chay')
  const literature = categories.find((item: Category): boolean => item.slug === 'van-hoc')
  const children = categories.find((item: Category): boolean => item.slug === 'thieu-nhi')
  const books = newest.data?.content ?? []

  return (
    <>
      <BookBanner />
      {newest.error && <Status state="error" message="Không thể tải sách mới." onRetry={newest.retry} />}
      {!newest.error && !newest.data && <Status state="loading" message="Đang tải sách mới…" />}
      {newest.data && !books.length && <Status state="empty" message="Chưa có sách mới." />}
      <BookShelf title="Sách mới" books={books} more="/?sort=newest" />
      {bestSellers && <Shelf item={bestSellers} collection />}
      {literature && (
        <>
          <Link className="literature-banner" to={'/?categoryId=' + literature.id}>Khám phá văn học</Link>
          <Shelf item={literature} />
        </>
      )}
      {children && <Shelf item={children} />}
    </>
  )
}
