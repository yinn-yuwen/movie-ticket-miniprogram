import { getCinemaById } from '../../data/showtimes'
import { getMovieById } from '../../utils/movieService'
import {
  buildSeatGrid,
  calcTotalPrice,
  formatSeatDisplay,
  seatsParam,
  toggleSeat,
  type SeatCell,
} from '../../utils/seatService'
import { loadShowtimeById } from '../../utils/showtimeService'

Page({
  data: {
    showtime: null as Showtime | null,
    movieTitle: '',
    cinemaName: '',
    infoLine: '',
    seatGrid: [] as SeatCell[][],
    selected: [] as string[],
    selectedLine: '未选座位',
    totalPrice: 0,
    totalLine: '¥0',
  },

  showtimeId: '',

  onLoad(query: Record<string, string | undefined>) {
    this.showtimeId = query.showtimeId || ''
    this.refresh()
  },

  onShow() {
    if (this.showtimeId) this.refresh()
  },

  async refresh() {
    const st = await loadShowtimeById(this.showtimeId)
    if (!st) {
      wx.showToast({ title: '场次不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
      return
    }
    const movie = getMovieById(st.movieId)
    const cinema = getCinemaById(st.cinemaId)
    // 回到本页时（例如支付后返回），剔除已经卖掉的座位，避免重复下单
    const sold = new Set(st.soldSeats)
    const selected = this.data.selected.filter((s) => !sold.has(s))
    const totalPrice = calcTotalPrice(this.showtimeId, selected, st)
    this.setData({
      showtime: st,
      movieTitle: movie?.title ?? '',
      cinemaName: cinema?.name ?? '',
      infoLine: `${st.date} ${st.startTime} · ${st.hall} · ${st.language}`,
      seatGrid: buildSeatGrid(st, selected),
      selected,
      selectedLine: this.formatSelectedLine(selected),
      totalPrice,
      totalLine: `¥${totalPrice}`,
    })
  },

  formatSelectedLine(selected: string[]): string {
    if (!selected.length) return '未选座位'
    return selected.map(formatSeatDisplay).join('、')
  },

  onSeatTap(e: WechatMiniprogram.TouchEvent) {
    const key = e.currentTarget.dataset.key as string
    const st = this.data.showtime
    if (!st || !key) return
    const selected = toggleSeat(this.data.selected, key, st)
    const totalPrice = calcTotalPrice(this.showtimeId, selected, st)
    this.setData({
      selected,
      seatGrid: buildSeatGrid(st, selected),
      selectedLine: this.formatSelectedLine(selected),
      totalPrice,
      totalLine: `¥${totalPrice}`,
    })
  },

  confirmSeats() {
    const { selected, showtime } = this.data
    if (!showtime || !selected.length) {
      wx.showToast({ title: '请先选择座位', icon: 'none' })
      return
    }
    wx.navigateTo({
      url: `/pages/order-confirm/order-confirm?showtimeId=${this.showtimeId}&seats=${seatsParam(selected)}`,
    })
  },
})
