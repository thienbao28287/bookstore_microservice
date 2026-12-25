import { getData } from '../../../services/apiClient'
import { ENDPOINTS } from '../../../services/endpoints'

export interface Book {
  id: number
  title: string
  author: string
  price: number
  listPrice?: number | null
  imageUrl?: string | null
  stock: number
  averageRating: number
  reviewCount: number
}

export interface BookDetail extends Book {
  status: string
  categoryId: number | null
  isbn: string | null
  publisher: string | null
  publishedYear: number | null
  pages: number | null
  dimensions: string | null
  description: string | null
  ageGroup: string | null
  categoryName: string
  sameAuthor: Book[]
}

export interface Category {
  id: number
  name: string
  slug: string
}

export interface Page<T> {
  content: T[]
  totalPages: number
  totalElements: number
}

export interface Review {
  id: number
  reviewerName: string
  rating: number
  content: string
}

export async function getCollections(signal: AbortSignal): Promise<Category[]> {
  return getData<Category[]>(ENDPOINTS.PRODUCTS.COLLECTIONS, signal)
}

export async function getCategories(signal: AbortSignal): Promise<Category[]> {
  return getData<Category[]>(ENDPOINTS.PRODUCTS.CATEGORIES, signal)
}

export async function getBooks(query: string, signal: AbortSignal): Promise<Page<Book>> {
  return getData<Page<Book>>(ENDPOINTS.PRODUCTS.LIST + '?' + query, signal)
}

export async function getCollectionBooks(id: number, page: number, size: number, signal: AbortSignal): Promise<Page<Book>> {
  return getData<Page<Book>>(ENDPOINTS.PRODUCTS.COLLECTION_BOOKS(id) + `?page=${page}&size=${size}`, signal)
}

export async function getBook(id: number, signal: AbortSignal): Promise<BookDetail> {
  return getData<BookDetail>(ENDPOINTS.PRODUCTS.DETAIL(id), signal)
}

export async function getReviews(id: number, page: number, signal: AbortSignal): Promise<Page<Review>> {
  const result = await getData<{ reviews: Page<Review> }>(ENDPOINTS.PRODUCTS.REVIEWS(id) + `?page=${page}`, signal)
  return result.reviews
}
