import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BookCatalog } from '../features/books/components/BookCatalog'
import { HomeShelves } from '../features/books/components/HomeShelves'
import type { Category } from '../features/books/services/bookService'

interface HomeProps {
  categories: Category[]
  collections: Category[]
}

export function HomePage({ categories, collections }: HomeProps): ReactNode {
  const [params] = useSearchParams()
  return (
    <main>
      {params.toString()
        ? <BookCatalog categories={categories} collections={collections} />
        : <HomeShelves categories={categories} collections={collections} />}
    </main>
  )
}
