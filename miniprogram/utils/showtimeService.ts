import { SHOWTIMES, getCinemaById, SCHEDULE_CINEMA_IDS } from '../data/showtimes'
import { isBackendEnabled } from './apiClient'
import { fetchShowtimeById, fetchShowtimes } from './backendApi'
import { getUserSoldSeats } from './storage'
import { getMovieById } from './movieService'

export function getMergedSoldSeats(st: Showtime): string[] {
  const userSold = getUserSoldSeats(st.id)
  const sold = st.soldSeats || []
  return [...new Set([...sold, ...userSold])]
}

export function getShowtimeById(id: string): Showtime | undefined {
  const st = SHOWTIMES.find((s) => s.id === id)
  if (!st) return undefined
  return { ...st, soldSeats: getMergedSoldSeats(st) }
}

export function isShowtimeActive(st: Showtime, now = new Date()): boolean {
  const today = formatDate(now)
  if (st.date < today) return false
  if (st.date > today) return true
  const [h, m] = st.startTime.split(':').map(Number)
  const start = new Date(now)
  start.setHours(h, m, 0, 0)
  return start.getTime() > now.getTime()
}

export function filterActiveShowtimes(list: Showtime[], now = new Date()): Showtime[] {
  return list
    .filter((s) => isShowtimeActive(s, now))
    .map((s) => ({ ...s, soldSeats: getMergedSoldSeats(s) }))
}

function hashId(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0
  return Math.abs(h)
}

/**
 * 把任意影院 ID（例如腾讯地图 POI id）映射到有排片数据的演示影院。
 * 同一影院每次都会映射到同一家，避免刷新后场次乱跳。
 */
export function resolveScheduleCinemaId(cinemaId: string): string {
  if (SCHEDULE_CINEMA_IDS.includes(cinemaId)) return cinemaId
  if (!cinemaId) return SCHEDULE_CINEMA_IDS[0]
  return SCHEDULE_CINEMA_IDS[hashId(cinemaId) % SCHEDULE_CINEMA_IDS.length]
}

/** 该影院是否真的有排片（用于提示「已切换到演示影院」） */
export function hasOwnSchedule(cinemaId: string): boolean {
  return SCHEDULE_CINEMA_IDS.includes(cinemaId)
}

export function getCinemasForMovie(movieId: string): Cinema[] {
  const ids = new Set<string>()
  SHOWTIMES.filter((s) => s.movieId === movieId).forEach((s) => ids.add(s.cinemaId))
  return [...ids]
    .map((id) => getCinemaById(id))
    .filter((c): c is Cinema => !!c)
}

export function getShowtimesByMovie(movieId: string, cinemaId?: string): Showtime[] {
  let list = SHOWTIMES.filter((s) => s.movieId === movieId)
  if (cinemaId) {
    const sid = resolveScheduleCinemaId(cinemaId)
    list = list.filter((s) => s.cinemaId === sid)
  }
  return filterActiveShowtimes(list)
}

export function getShowtimesByCinema(cinemaId: string, movieId?: string): Showtime[] {
  const sid = resolveScheduleCinemaId(cinemaId)
  let list = SHOWTIMES.filter((s) => s.cinemaId === sid)
  if (movieId) list = list.filter((s) => s.movieId === movieId)
  return filterActiveShowtimes(list)
}

export function getUpcomingShowtimes(movieId: string, limit = 3): Showtime[] {
  return getShowtimesByMovie(movieId).slice(0, limit)
}

export function remainingSeats(st: Showtime): number {
  const total = st.seatRows * st.seatCols
  const sold = getMergedSoldSeats(st)
  return Math.max(0, total - sold.length)
}

export function groupByDate(showtimes: Showtime[]): { date: string; label: string; items: Showtime[] }[] {
  const map = new Map<string, Showtime[]>()
  for (const s of showtimes) {
    const arr = map.get(s.date) || []
    arr.push(s)
    map.set(s.date, arr)
  }
  const today = formatToday()
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, items]) => ({
      date,
      label: date === today ? '今天' : date === formatTomorrow() ? '明天' : date,
      items: sortShowtimes(items),
    }))
    .filter((g) => g.items.length > 0)
}

export type ShowtimeRow = Showtime & {
  remainLine: string
  cinemaName: string
  movieTitle: string
}

export function enrichShowtime(st: Showtime): ShowtimeRow {
  const merged = { ...st, soldSeats: getMergedSoldSeats(st) }
  const cinema = getCinemaById(st.cinemaId)
  const movie = getMovieById(st.movieId)
  return {
    ...merged,
    remainLine: `余${remainingSeats(merged)}座`,
    cinemaName: cinema?.name ?? '影院',
    movieTitle: movie?.title ?? '',
  }
}

function sortShowtimes(list: Showtime[]): Showtime[] {
  return [...list].sort((a, b) => {
    const d = a.date.localeCompare(b.date)
    if (d !== 0) return d
    return a.startTime.localeCompare(b.startTime)
  })
}

function formatToday(): string {
  return formatDate(new Date())
}

function formatTomorrow(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return formatDate(d)
}

function formatDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function canBuyMovie(movie: Movie | undefined): boolean {
  return movie?.status === 'now_showing' || movie?.status === 'presale'
}

export async function loadShowtimes(movieId?: string, cinemaId?: string): Promise<Showtime[]> {
  if (isBackendEnabled()) {
    return fetchShowtimes(movieId, cinemaId)
  }
  if (movieId) {
    return getShowtimesByMovie(movieId, cinemaId)
  }
  if (cinemaId) {
    return getShowtimesByCinema(cinemaId)
  }
  return []
}

export async function loadShowtimeById(id: string): Promise<Showtime | undefined> {
  if (isBackendEnabled()) {
    try {
      return await fetchShowtimeById(id)
    } catch {
      return undefined
    }
  }
  return getShowtimeById(id)
}
