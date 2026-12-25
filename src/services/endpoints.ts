export const ENDPOINTS = {
  PROFILE: '/api/v1/me',
  AUTH: {
    REGISTER: '/api/v1/auth/register',
    LOGIN: '/api/v1/auth/login',
    REFRESH: '/api/v1/auth/refresh',
    LOGOUT: '/api/v1/auth/logout',
  },
  PRODUCTS: {
    LIST: '/api/v1/books',
    DETAIL: (id: string | number): string => `/api/v1/books/${encodeURIComponent(id)}`,
    REVIEWS: (id: number): string => `/api/v1/books/${id}/reviews`,
    REVIEW_ELIGIBILITY: '/api/v1/reviews/eligibility',
    SUBMIT_REVIEW: '/api/v1/reviews',
    CATEGORIES: '/api/v1/categories',
    COLLECTIONS: '/api/v1/collections',
    COLLECTION_BOOKS: (id: number): string => `/api/v1/collections/${id}/books`,
  },
  SHOPPING: {
    PREVIEW: '/api/v1/orders/preview',
    ORDERS: '/api/v1/orders',
    ORDER: (id: number): string => `/api/v1/orders/${id}`,
    CANCEL_ORDER: (id: number): string => `/api/v1/orders/${id}/cancel`,
    CART: '/api/v1/cart',
    ITEMS: '/api/v1/cart/items',
    FAVORITES: '/api/v1/favorites',
    FAVORITE: (id: number): string => `/api/v1/favorites/${id}`,
  },
} as const
