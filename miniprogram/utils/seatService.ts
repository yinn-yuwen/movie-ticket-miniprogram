import { getShowtimeById } from './showtimeService'

export type SeatCell = {
  key: string
  row: number
  col: number
  rowLabel: string
  status: 'available' | 'sold' | 'selected'
}

const ROW_LABELS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

export function rowLabel(rowIndex: number): string {
  return ROW_LABELS[rowIndex] ?? String(rowIndex + 1)
}

export function parseSeatKey(key: string): { row: number; col: number } | null {
  const m = /^(\d+)-(\d+)$/.exec(key)
  if (!m) return null
  return { row: Number(m[1]), col: Number(m[2]) }
}

export function formatSeatDisplay(key: string): string {
  const p = parseSeatKey(key)
  if (!p) return key
  return `${rowLabel(p.row)}排${p.col}座`
}

export function buildSeatGrid(showtime: Showtime, selected: string[]): SeatCell[][] {
  const soldSet = new Set(showtime.soldSeats)
  const selectedSet = new Set(selected)
  const grid: SeatCell[][] = []
  for (let r = 0; r < showtime.seatRows; r++) {
    const row: SeatCell[] = []
    for (let c = 1; c <= showtime.seatCols; c++) {
      const key = `${r}-${c}`
      let status: SeatCell['status'] = 'available'
      if (soldSet.has(key)) status = 'sold'
      else if (selectedSet.has(key)) status = 'selected'
      row.push({
        key,
        row: r,
        col: c,
        rowLabel: rowLabel(r),
        status,
      })
    }
    grid.push(row)
  }
  return grid
}

export function toggleSeat(selected: string[], key: string, showtime: Showtime): string[] {
  if (showtime.soldSeats.includes(key)) return selected
  const i = selected.indexOf(key)
  if (i >= 0) {
    const next = [...selected]
    next.splice(i, 1)
    return next
  }
  if (selected.length >= 4) {
    wx.showToast({ title: '最多选4个座位', icon: 'none' })
    return selected
  }
  return [...selected, key]
}

export function calcTotalPrice(showtimeId: string, seats: string[], st?: Showtime | null): number {
  const show = st ?? getShowtimeById(showtimeId)
  if (!show || !seats.length) return 0
  return show.price * seats.length
}

export function seatsParam(seats: string[]): string {
  return seats.join(',')
}

export function parseSeatsParam(param: string | undefined): string[] {
  if (!param) return []
  return param.split(',').filter(Boolean)
}
