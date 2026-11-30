import { CINEMAS } from './cinemas'
import { MOVIES } from './movies'

const CINEMA_IDS = ['c1', 'c2', 'c3']

/** 有排片数据的演示影院 ID（与后端 DataSeeder 保持一致） */
export const SCHEDULE_CINEMA_IDS: string[] = CINEMA_IDS

const TIME_SLOTS = ['10:30', '14:00', '19:30', '21:45']
const HALLS = [
  { hall: '1号厅', price: 35, imax: false },
  { hall: '3号厅 IMAX', price: 55, imax: true },
  { hall: '5号厅', price: 38, imax: false },
  { hall: '2号厅 杜比', price: 48, imax: false },
]
const LANGUAGES = ['国语', '英语', '原声']

function formatDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function hashSeed(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function generateSoldSeats(showtimeId: string, rows: number, cols: number): string[] {
  const total = rows * cols
  const seed = hashSeed(showtimeId)
  const count = Math.floor(total * (0.15 + (seed % 11) / 100))
  const sold: string[] = []
  for (let i = 0; sold.length < count && i < total * 3; i++) {
    const n = (seed + i * 17) % total
    const row = Math.floor(n / cols)
    const col = (n % cols) + 1
    const key = `${row}-${col}`
    if (!sold.includes(key)) sold.push(key)
  }
  return sold
}

function buildShowtimes(): Showtime[] {
  const list: Showtime[] = []
  const ticketMovies = MOVIES.filter((m) => m.status === 'now_showing' || m.status === 'presale')
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (const movie of ticketMovies) {
    for (let dayOffset = 0; dayOffset < 3; dayOffset++) {
      const d = new Date(today)
      d.setDate(d.getDate() + dayOffset)
      const dateStr = formatDate(d)

      CINEMA_IDS.forEach((cinemaId, ci) => {
        TIME_SLOTS.forEach((startTime, ti) => {
          const hallInfo = HALLS[(ci + ti) % HALLS.length]
          const id = `st-${movie.id}-${cinemaId}-${dateStr}-${startTime.replace(':', '')}`
          const seatRows = 8
          const seatCols = 10
          list.push({
            id,
            movieId: movie.id,
            cinemaId,
            date: dateStr,
            startTime,
            hall: hallInfo.hall,
            language: LANGUAGES[(ci + ti + Number(movie.id)) % LANGUAGES.length],
            price: hallInfo.price,
            seatRows,
            seatCols,
            soldSeats: generateSoldSeats(id, seatRows, seatCols),
          })
        })
      })
    }
  }
  return list
}

export const SHOWTIMES: Showtime[] = buildShowtimes()

export function getCinemaById(id: string): Cinema | undefined {
  return CINEMAS.find((c) => c.id === id)
}
