import {
  getMovieById,
  loadCommentsForMovie,
  typeLabels,
} from '../../utils/movieService'
import {
  appendCommentAsync,
  getUserProfile,
  isFavorite,
  isReminded,
  syncFavoritesFromBackend,
  syncRemindersFromBackend,
  toggleFavorite,
  toggleRemind,
} from '../../utils/storage'
import { requireLogin } from '../../utils/session'
import {
  canBuyMovie,
  enrichShowtime,
  loadShowtimes,
  type ShowtimeRow,
} from '../../utils/showtimeService'

Page({
  data: {
    movie: null as (Movie & { typeLine: string }) | null,
    comments: [] as Comment[],
    commentDraft: '',
    isFav: false,
    isLogged: false,
    canBuy: false,
    isReminded: false,
    submittingComment: false,
    upcomingSlots: [] as ShowtimeRow[],
  },

  movieId: '',

  onLoad(query: Record<string, string | undefined>) {
    const id = query.id || ''
    this.movieId = id
    const m = getMovieById(id)
    if (!m) {
      wx.showToast({ title: '影片不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
      return
    }
    this.setData({
      movie: { ...m, typeLine: typeLabels(m.types) },
      canBuy: canBuyMovie(m),
      isReminded: isReminded(id),
    })
    this.refreshState()
    this.loadComments()
    this.loadShowtimes()
  },

  onShow() {
    if (!this.movieId || !getMovieById(this.movieId)) return
    this.refreshState()
    this.loadComments()
    this.loadShowtimes()
  },

  async loadShowtimes() {
    if (!this.movieId) return
    try {
      const raw = await loadShowtimes(this.movieId)
      const slots = raw.slice(0, 3).map((s) => enrichShowtime(s))
      this.setData({ upcomingSlots: slots })
    } catch {
      this.setData({ upcomingSlots: [] })
    }
  },

  async refreshState() {
    const logged = !!getUserProfile()
    if (logged) {
      await syncFavoritesFromBackend().catch(() => undefined)
      await syncRemindersFromBackend().catch(() => undefined)
    }
    const m = getMovieById(this.movieId)
    this.setData({
      isLogged: logged,
      isFav: this.movieId ? isFavorite(this.movieId) : false,
      canBuy: canBuyMovie(m),
      isReminded: this.movieId ? isReminded(this.movieId) : false,
    })
  },

  async loadComments() {
    if (!this.movieId || !getMovieById(this.movieId)) return
    try {
      const comments = await loadCommentsForMovie(this.movieId)
      this.setData({ comments })
    } catch {
      this.setData({ comments: [] })
    }
  },

  onCommentInput(e: WechatMiniprogram.Input) {
    this.setData({ commentDraft: e.detail.value })
  },

  async submitComment() {
    if (this.data.submittingComment) return
    if (!requireLogin('登录后才能发表评论')) return

    const content = (this.data.commentDraft || '').trim()
    if (!content) {
      wx.showToast({ title: '请输入评论', icon: 'none' })
      return
    }
    if (content.length > 300) {
      wx.showToast({ title: '评论最多 300 字', icon: 'none' })
      return
    }

    const u = getUserProfile()
    if (!u) return
    const now = new Date()
    const time = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`

    this.setData({ submittingComment: true })
    try {
      await appendCommentAsync(this.movieId, {
        author: u.nickName || '用户',
        content,
        time,
      })
      this.setData({ commentDraft: '' })
      await this.loadComments()
      wx.showToast({ title: '已发布', icon: 'success' })
    } catch (err) {
      const msg = err instanceof Error ? err.message : '发布失败'
      wx.showToast({ title: msg.length > 20 ? '发布失败，请稍后再试' : msg, icon: 'none' })
    } finally {
      this.setData({ submittingComment: false })
    }
  },

  goBuy() {
    if (!this.movieId) return
    wx.navigateTo({ url: `/pages/showtime/showtime?movieId=${this.movieId}` })
  },

  goSlot(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    if (!id) return
    wx.navigateTo({ url: `/pages/seat/seat?showtimeId=${id}` })
  },

  goNearbyCinema() {
    const app = getApp<IAppOption>()
    app.globalData.pendingCinemaMovieId = this.movieId
    app.globalData.pendingCinemaMovieTitle = this.data.movie?.title ?? ''
    wx.switchTab({ url: '/pages/cinema/cinema' })
  },

  async onRemind() {
    if (!this.movieId) return
    if (!requireLogin('登录后可设置上映提醒')) return
    try {
      const on = await toggleRemind(this.movieId)
      this.setData({ isReminded: on })
      wx.showToast({ title: on ? '已开启上映提醒' : '已取消提醒', icon: 'none' })
    } catch {
      wx.showToast({ title: '操作失败，请稍后再试', icon: 'none' })
    }
  },

  async onToggleFavorite() {
    if (!requireLogin('登录后可收藏影片')) return
    if (!this.movieId) return
    try {
      const on = await toggleFavorite(this.movieId)
      this.setData({ isFav: on })
      wx.showToast({ title: on ? '已收藏' : '已取消收藏', icon: 'none' })
    } catch {
      wx.showToast({ title: '操作失败，请稍后再试', icon: 'none' })
    }
  },

  onShareAppMessage() {
    const movie = this.data.movie
    return {
      title: movie ? `《${movie.title}》正在热映` : '影院购票',
      path: `/pages/detail/detail?id=${this.movieId}`,
    }
  },
})
