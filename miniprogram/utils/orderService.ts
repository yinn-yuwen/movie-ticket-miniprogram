import { SHOWTIMES, getCinemaById } from '../data/showtimes'
import { isBackendEnabled } from './apiClient'
import {
  createOrder as createOrderApi,
  fetchOrderById,
  fetchOrders,
  type OrderRow,
} from './backendApi'
import { getShowtimeById, isShowtimeActive } from './showtimeService'
import { formatSeatDisplay } from './seatService'
import { getMovieById } from './movieService'
import { getOrders, getUserId, markSeatsSold, saveOrders } from './storage'

export type { OrderRow }

const MAX_SEATS_PER_ORDER = 4

function enrichOrderLocal(o: Order): OrderRow {
  const movie = getMovieById(o.movieId)
  const cinema = getCinemaById(o.cinemaId)
  const st = getShowtimeById(o.showtimeId)
  const statusMap: Record<OrderStatus, string> = {
    pending: '待支付',
    paid: '已支付',
    cancelled: '已取消',
  }
  return {
    ...o,
    movieTitle: movie?.title ?? '影片',
    cinemaName: cinema?.name ?? '影院',
    showtimeLine: st ? `${st.date} ${st.startTime} ${st.hall}` : '',
    seatsLine: o.seats.map(formatSeatDisplay).join('、'),
    statusLabel: statusMap[o.status],
  }
}

export function listOrders(): OrderRow[] {
  return getOrders()
    .map(enrichOrderLocal)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function loadOrders(): Promise<OrderRow[]> {
  const userId = getUserId()
  if (isBackendEnabled() && userId) {
    return fetchOrders(userId)
  }
  return listOrders()
}

export async function getOrderById(id: string): Promise<OrderRow | undefined> {
  if (isBackendEnabled() && getUserId()) {
    try {
      return await fetchOrderById(id)
    } catch {
      return undefined
    }
  }
  return listOrders().find((o) => o.id === id)
}

function formatNow(): string {
  const now = new Date()
  const y = now.getFullYear()
  const mo = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const h = String(now.getHours()).padStart(2, '0')
  const mi = String(now.getMinutes()).padStart(2, '0')
  return `${y}-${mo}-${d} ${h}:${mi}`
}

/**
 * 下单（演示环境直接视为已支付）。
 * 失败时抛出带可读文案的 Error，由页面统一 toast 展示。
 */
export async function createOrder(showtimeId: string, seats: string[]): Promise<Order> {
  if (!showtimeId) throw new Error('场次信息缺失')
  if (!seats.length) throw new Error('请先选择座位')
  if (seats.length > MAX_SEATS_PER_ORDER) {
    throw new Error(`每单最多购买 ${MAX_SEATS_PER_ORDER} 个座位`)
  }

  if (isBackendEnabled()) {
    const userId = getUserId()
    if (!userId) throw new Error('请先登录后再购票')
    return createOrderApi(userId, showtimeId, seats)
  }

  const raw = SHOWTIMES.find((s) => s.id === showtimeId)
  if (!raw) throw new Error('场次不存在')
  const st = getShowtimeById(showtimeId)
  if (!st) throw new Error('场次不存在')
  if (!isShowtimeActive(st)) throw new Error('该场次已开场，无法购票')

  const sold = new Set(st.soldSeats)
  const conflict = seats.find((s) => sold.has(s))
  if (conflict) {
    throw new Error(`座位 ${formatSeatDisplay(conflict)} 已被占用，请重选`)
  }

  const order: Order = {
    id: `ord-${Date.now()}`,
    movieId: st.movieId,
    cinemaId: st.cinemaId,
    showtimeId,
    seats: [...seats],
    totalPrice: st.price * seats.length,
    status: 'paid',
    createdAt: formatNow(),
  }
  markSeatsSold(showtimeId, seats)
  const orders = getOrders()
  orders.unshift(order)
  saveOrders(orders)
  return order
}
