import { request } from './apiClient'

export function healthCheck(): Promise<string> {
  return request<string>({ url: '/api/health' })
}

export function login(code: string, nickName: string, avatarUrl: string, openId?: string) {
  return request<{ userId: number; openId: string; nickName: string; avatarUrl: string }>({
    url: '/api/auth/login',
    method: 'POST',
    data: { code, nickName, avatarUrl, openId },
  })
}

export function fetchMovies(status?: MovieStatus) {
  const url = status ? `/api/movies?status=${status}` : '/api/movies'
  return request<Movie[]>({ url })
}

export function fetchMovieBanners() {
  return request<Movie[]>({ url: '/api/movies/banners' })
}

export function fetchMovieById(id: string) {
  return request<Movie>({ url: `/api/movies/${id}` })
}

export function fetchShowtimes(movieId?: string, cinemaId?: string) {
  let url = '/api/showtimes?'
  if (movieId) url += `movieId=${movieId}&`
  if (cinemaId) url += `cinemaId=${cinemaId}&`
  return request<Showtime[]>({ url })
}

export function fetchShowtimeById(id: string) {
  return request<Showtime>({ url: `/api/showtimes/${id}` })
}

export function createOrder(userId: number, showtimeId: string, seats: string[]) {
  return request<Order>({
    url: '/api/orders',
    method: 'POST',
    data: { userId, showtimeId, seats },
  })
}

export function fetchOrders(userId: number) {
  return request<OrderRow[]>({ url: `/api/orders?userId=${userId}` })
}

export function fetchOrderById(id: string) {
  return request<OrderRow>({ url: `/api/orders/${id}` })
}

export function fetchFavoriteIds(userId: number) {
  return request<string[]>({ url: `/api/users/${userId}/favorites` })
}

export function toggleFavoriteApi(userId: number, movieId: string) {
  return request<{ on: boolean }>({
    url: `/api/users/${userId}/favorites/${movieId}/toggle`,
    method: 'POST',
  })
}

export function fetchRemindIds(userId: number) {
  return request<string[]>({ url: `/api/users/${userId}/reminders` })
}

export function toggleRemindApi(userId: number, movieId: string) {
  return request<{ on: boolean }>({
    url: `/api/users/${userId}/reminders/${movieId}/toggle`,
    method: 'POST',
  })
}

export function fetchComments(movieId: string) {
  return request<Comment[]>({ url: `/api/movies/${movieId}/comments` })
}

export function addCommentApi(userId: number, movieId: string, author: string, content: string) {
  return request<Comment>({
    url: `/api/movies/${movieId}/comments`,
    method: 'POST',
    data: { userId, author, content },
  })
}

export type OrderRow = Order & {
  movieTitle: string
  cinemaName: string
  showtimeLine: string
  seatsLine: string
  statusLabel: string
}
