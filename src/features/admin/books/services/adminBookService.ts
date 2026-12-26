import axios from 'axios'
import { z } from 'zod'
import { apiClient, getData } from '../../../../services/apiClient'
import { ENDPOINTS } from '../../../../services/endpoints'
import { bookStatus } from '../schemas/bookSchema'
import type { BookValues } from '../schemas/bookSchema'

const bookResponse = z.object({
  id: z.number().int(),
  title: z.string(),
  author: z.string(),
  isbn: z.string().nullable(),
  publisher: z.string(),
  publishedYear: z.number().nullable(),
  description: z.string(),
  imageUrl: z.string(),
  price: z.number(),
  listPrice: z.number().nullable(),
  stock: z.number().int(),
  pages: z.number().nullable(),
  dimensions: z.string(),
  ageGroup: z.string(),
  categoryId: z.number().nullable(),
  status: bookStatus,
})

const bookPage = z.object({
  content: z.array(bookResponse),
  totalPages: z.number().int().nonnegative(),
  totalElements: z.number().int().nonnegative(),
})

export type AdminBook = z.infer<typeof bookResponse>
export type BookPage = z.infer<typeof bookPage>

export async function getBooks(query: string, signal: AbortSignal): Promise<BookPage> {
  const data = await getData<unknown>(ENDPOINTS.ADMIN.BOOKS + '?' + query, signal)
  return bookPage.parse(data)
}

export async function getBook(id: number, signal: AbortSignal): Promise<AdminBook> {
  const data = await getData<unknown>(ENDPOINTS.ADMIN.BOOK(id), signal)
  return bookResponse.parse(data)
}

export async function saveBook(values: BookValues, id?: number): Promise<void> {
  const payload = {
    ...values,
    price: Number(values.price),
    stock: Number(values.stock),
    listPrice: values.listPrice ? Number(values.listPrice) : null,
    pages: values.pages ? Number(values.pages) : null,
    publishedYear: values.publishedYear ? Number(values.publishedYear) : null,
    categoryId: values.categoryId ? Number(values.categoryId) : null,
  }
  const response = id === undefined
    ? await apiClient.post<{ success: boolean }>(ENDPOINTS.ADMIN.BOOKS, payload)
    : await apiClient.put<{ success: boolean }>(ENDPOINTS.ADMIN.BOOK(id), payload)
  if (!response.data.success) throw new Error('Không thể lưu sách')
}

export async function deleteBook(id: number): Promise<string> {
  const { data } = await apiClient.delete<{ success: boolean; data: { deleted: boolean; status: string | null } }>(
    ENDPOINTS.ADMIN.BOOK(id)
  )
  if (data.success && data.data?.deleted === true) return 'Đã xóa sách.'
  if (data.success && data.data?.status === 'INACTIVE') return 'Sách đã có đơn hàng và đã chuyển sang ngừng kinh doanh.'
  throw new Error('Không thể xác nhận kết quả xóa')
}

export function bookError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    if (status === 403) return 'Bạn không có quyền quản lý sách.'
    if (status === 404) return 'Sách không còn tồn tại. Vui lòng tải lại danh sách.'
    if (status === 409) return 'ISBN đã tồn tại.'
    if (status === 400) return 'Vui lòng kiểm tra thông tin sách và danh mục.'
  }
  return 'Chưa xác nhận được kết quả. Vui lòng kiểm tra lại danh sách trước khi thử lại.'
}
