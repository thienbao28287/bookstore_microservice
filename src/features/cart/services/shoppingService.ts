import { apiClient, getData } from '../../../services/apiClient'
import { ENDPOINTS } from '../../../services/endpoints'
import type { Book, Page } from '../../books/services/bookService'

export interface CartItem {
  bookId: number
  title: string
  quantity: number
  lineTotal: number
  available: boolean
  note: string | null
}

export interface Cart {
  items: CartItem[]
  subtotal: number
}

export type Favorite = Pick<Book, 'id' | 'title' | 'price' | 'imageUrl'>

export function getCart(signal: AbortSignal): Promise<Cart> {
  return getData<Cart>(ENDPOINTS.SHOPPING.CART, signal)
}

export function getFavorites(page: number, signal: AbortSignal): Promise<Page<Favorite>> {
  return getData<Page<Favorite>>(ENDPOINTS.SHOPPING.FAVORITES + '?page=' + page, signal)
}

export async function getFavorite(id: number, signal: AbortSignal): Promise<boolean> {
  const result = await getData<{ favorite: boolean }>(ENDPOINTS.SHOPPING.FAVORITE(id), signal)
  return result.favorite
}

export async function changeFavorite(id: number, favorite: boolean): Promise<boolean> {
  const url = ENDPOINTS.SHOPPING.FAVORITE(id)
  const response = favorite
    ? await apiClient.post<{ data: { favorite: boolean } }>(url)
    : await apiClient.delete<{ data: { favorite: boolean } }>(url)
  return response.data.data.favorite
}

export async function addToCart(bookId: number, quantity: number): Promise<void> {
  await apiClient.post(ENDPOINTS.SHOPPING.ITEMS, { bookId, quantity })
}

export async function removeFromCart(bookId: number): Promise<void> {
  await apiClient.delete(ENDPOINTS.SHOPPING.ITEMS + '/' + bookId)
}
