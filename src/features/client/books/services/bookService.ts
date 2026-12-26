import { apiClient, getData } from '../../../../services/apiClient'
import { ENDPOINTS } from '../../../../services/endpoints'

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
  content: string | null
  mine: boolean
}

export interface ReviewEligibility {
  eligible: boolean
  reason: string | null
  existing: Review | null
}

export interface BookReviewPage {
  reviews: Page<Review>
  summary: { count: number; average: number }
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

export function getReviews(id: number, page: number, signal: AbortSignal): Promise<BookReviewPage> {
  return getData<BookReviewPage>(ENDPOINTS.PRODUCTS.REVIEWS(id) + `?page=${page}`, signal)
}

export function getReviewEligibility(bookId: number, signal: AbortSignal): Promise<ReviewEligibility> {
  return getData<ReviewEligibility>(ENDPOINTS.PRODUCTS.REVIEW_ELIGIBILITY + '?bookId=' + bookId, signal)
}

export async function submitReview(bookId: number, rating: number, content: string): Promise<Review> {
  const response = await apiClient.post<{ success: boolean; data: Review }>(ENDPOINTS.PRODUCTS.SUBMIT_REVIEW, {
    bookId, rating, content: content.trim() || undefined,
  })
  if (!response.data.success || !response.data.data) throw new Error('Không thể gửi đánh giá')
  return response.data.data
}
