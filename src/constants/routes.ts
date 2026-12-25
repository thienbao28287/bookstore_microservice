export const ROUTES = {
  HOME: '/',
  CHECKOUT: '/checkout',
  BOOK: '/books/:id',
  book: (id: number): string => `/books/${id}`,
  LOGIN: '/login',
  REGISTER: '/login?mode=register',
  LEGACY_REGISTER: '/register',
} as const
