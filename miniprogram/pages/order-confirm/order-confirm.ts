import { getCinemaById } from '../../data/showtimes'
import { createOrder } from '../../utils/orderService'
import { formatSeatDisplay, parseSeatsParam } from '../../utils/seatService'
import { loadShowtimeById } from '../../utils/showtimeService'
import { getMovieById } from '../../utils/movieService'
import { canPlaceOrder, requireLogin } from '../../utils/session'

Page({
  data: {
    movieTitle: '',
    cinemaName: '',
    showtimeLine: '',
    seatsLine: '',
    totalLine: '',
    durationLine: '',
    paying: false,
  },

  showtimeId: '',
  seats: [] as string[],

  onLoad(query: Record<string, string | undefined>) {
    this.showtimeId = query.showtimeId || ''
    this.seats = parseSeatsParam(query.seats)
    this.load()
  },

  async load() {
    const st = await loadShowtimeById(this.showtimeId)
    if (!st || !this.seats.length) {
      wx.showToast({ title: '订单信息无效', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
      return
    }
    const movie = getMovieById(st.movieId)
    const cinema = getCinemaById(st.cinemaId)
    const total = st.price * this.seats.length
    this.setData({
      movieTitle: movie?.title ?? '',
      cinemaName: cinema?.name ?? '',
      showtimeLine: `${st.date} ${st.startTime} · ${st.hall} · ${st.language}`,
      seatsLine: this.seats.map(formatSeatDisplay).join('、'),
      totalLine: `¥${total}`,
      durationLine: movie?.duration ? `${movie.duration}分钟` : '',
    })
  },

  async pay() {
    if (this.data.paying) return
    if (!requireLogin('请先登录后再购票')) return
    if (!canPlaceOrder()) {
      wx.showModal({
        title: '登录状态异常',
        content: '未获取到账号信息，请重新登录后再试。',
        confirmText: '重新登录',
        success: (r) => {
          if (r.confirm) wx.navigateTo({ url: '/pages/login/login' })
        },
      })
      return
    }

    this.setData({ paying: true })
    wx.showLoading({ title: '支付中', mask: true })
    try {
      const order = await createOrder(this.showtimeId, this.seats)
      wx.hideLoading()
      wx.showToast({ title: '支付成功', icon: 'success' })
      setTimeout(() => {
        wx.redirectTo({ url: `/pages/order-detail/order-detail?id=${order.id}` })
      }, 800)
    } catch (err) {
      wx.hideLoading()
      this.setData({ paying: false })
      const msg = err instanceof Error ? err.message : '下单失败'
      wx.showModal({
        title: '下单失败',
        content: msg || '请稍后重试',
        showCancel: false,
      })
    }
  },
})
