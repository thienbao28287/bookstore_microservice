import { useCallback } from 'react'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Pagination } from '../../../../components/ui/Pagination'
import { FadingList } from '../../../../components/ui/FadingList'
import { Status } from '../../../../components/ui/Feedback'
import { Select } from '../../../../components/ui/Fields'
import { useRequest } from '../../../../hooks/useRequest'
import { getBooks, getCollectionBooks } from '../services/bookService'
import type { Book, Category, Page } from '../services/bookService'
import { BookCard } from './BookCard'
import { BookFilters } from './BookFilters'
import type { Filters } from './BookFilters'

interface CatalogProps {
  categories: Category[]
  collections: Category[]
}

export function BookCatalog({ categories, collections }: CatalogProps): ReactNode {
  const [params, setParams] = useSearchParams()
  const requestedPage = Number(params.get('page'))
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const collectionId = Number(params.get('collection'))
  const collection = collections.find((item: Category): boolean => item.id === collectionId)
  const category = categories.find((item: Category): boolean => String(item.id) === params.get('categoryId'))
  const filters: Filters = {
    query: params.get('q') ?? '',
    category: params.get('categoryId') ?? '',
    minPrice: params.get('minPrice') ?? '',
    maxPrice: params.get('maxPrice') ?? '',
    sort: params.get('sort') ?? 'newest',
  }
  const catalogParams = new URLSearchParams(params)
  catalogParams.delete('inStock')
  const query = new URLSearchParams(catalogParams)
  query.set('size', '20')
  query.set('page', String(page - 1))
  const request = query.toString()
  const load = useCallback((signal: AbortSignal): ReturnType<typeof getBooks> =>
    collectionId ? getCollectionBooks(collectionId, page - 1, 20, signal) : getBooks(request, signal),
  [collectionId, page, request])
  const result = useRequest(load)
  function apply(values: Filters): void {
    const next = new URLSearchParams({ sort: values.sort })
    if (values.query.trim()) next.set('q', values.query.trim())
    if (values.category) next.set('categoryId', values.category)
    if (values.minPrice) next.set('minPrice', values.minPrice)
    if (values.maxPrice) next.set('maxPrice', values.maxPrice)
    setParams(next)
  }

  function changePage(number: number): void {
    const next = new URLSearchParams(catalogParams)
    next.set('page', String(number))
    setParams(next)
  }

  function changeSort(sort: string): void {
    const next = new URLSearchParams(catalogParams)
    next.set('sort', sort)
    next.delete('page')
    setParams(next)
  }

  const title = collection?.name ?? category?.name ?? (filters.query ? 'Kết quả tìm kiếm' : 'Tất cả sách')

  return (
    <section className="catalog">
      <BookFilters id="catalog" filters={filters} collection={!!collectionId}
        categories={categories.map((item: Category) => ({ value: String(item.id), label: item.name }))}
        onChange={apply} />
      <div className="catalog-results">
        <div className="shelf-heading">
          <h1>{title}</h1>
          {!collectionId && (
            <Select id="catalog-sort" label="Sắp xếp" value={filters.sort} onChange={changeSort}
              options={[
                { value: 'newest', label: 'Mới nhất' },
                { value: 'price_asc', label: 'Giá tăng dần' },
                { value: 'price_desc', label: 'Giá giảm dần' },
                { value: 'title', label: 'Tên sách' },
              ]} />
          )}
        </div>
        {result.error && <Status state="error" message="Không thể tải danh sách sách." onRetry={result.retry} />}
        <FadingList data={result.data} error={result.error} loadingMessage="Đang tải sách…">
          {(data: Page<Book>): ReactNode => (
            <>
              {!data.content.length && <Status state="empty" message="Không tìm thấy sách phù hợp." />}
              <div className="book-grid">
                {data.content.map((book: Book): ReactNode => <BookCard key={book.id} book={book} />)}
              </div>
              <Pagination page={page} pageCount={data.totalPages} onChange={changePage} />
            </>
          )}
        </FadingList>
      </div>
    </section>
  )
}
