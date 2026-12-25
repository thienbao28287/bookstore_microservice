export const ROUTES = {
  HOME: '/',
  CHECKOUT: '/checkout',
  PROFILE: '/profile',
  ORDERS: '/orders',
  ORDER: '/orders/:id',
  order: (id: number): string => `/orders/${id}`,
  BOOK: '/books/:id',
  book: (id: number): string => `/books/${id}`,
  LOGIN: '/login',
  REGISTER: '/login?mode=register',
  LEGACY_REGISTER: '/register',
} as const
