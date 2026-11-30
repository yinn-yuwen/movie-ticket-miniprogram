import { getMovieById } from '../../utils/movieService'
import {
  enrichShowtime,
  groupByDate,
  loadShowtimes,
  remainingSeats,
  resolveScheduleCinemaId,
  type ShowtimeRow,
} from '../../utils/showtimeService'
import { getCinemaById } from '../../data/showtimes'

Page({
  data: {
    movie: null as Movie | null,
    cinemaName: '',
    cinemaOnly: false,
    cinemaOptions: [] as { id: string; name: string }[],
    cinemaIndex: 0,
    groups: [] as { date: string; label: string; items: ShowtimeRow[] }[],
    loading: true,
  },

  movieId: '',
  cinemaId: '',

  onLoad(query: Record<string, string | undefined>) {
    this.movieId = query.movieId || ''
    this.cinemaId = query.cinemaId || ''
    this.load()
  },

  async load() {
    this.setData({ loading: true })
    try {
      const movie = this.movieId ? getMovieById(this.movieId) : null
      if (this.movieId && !movie) {
        wx.showToast({ title: '影片不存在', icon: 'none' })
        setTimeout(() => wx.navigateBack(), 1500)
        return
      }

      let list: Showtime[]
      if (this.movieId) {
        // 先取该片全部影院的场次，用于生成影院下拉，再按当前影院过滤
        const all = await loadShowtimes(this.movieId)
        this.buildCinemaOptions(all)
        list = this.cinemaId ? all.filter((s) => s.cinemaId === this.cinemaId) : all
      } else {
        const sid = this.cinemaId ? resolveScheduleCinemaId(this.cinemaId) : ''
        list = await loadShowtimes(undefined, sid || undefined)
      }

      const cinemaOnly = !!this.cinemaId && !this.movieId
      const cinemaName = this.resolveCinemaName()

      const groups = groupByDate(list).map((g) => ({
        ...g,
        items: g.items.map((s) => enrichShowtime(s)),
      }))

      this.setData({ movie, cinemaName, cinemaOnly, groups, loading: false })
    } catch (e) {
      this.setData({ loading: false })
      const msg = e instanceof Error ? e.message : '加载场次失败'
      console.error('loadShowtimes failed', e)
      wx.showToast({ title: msg.length > 20 ? '加载场次失败' : msg, icon: 'none', duration: 3000 })
    }
  },

  /** 由场次列表推导可选影院；保留当前选中项，避免切换后下拉只剩一家 */
  buildCinemaOptions(list: Showtime[]) {
    const ids = [...new Set(list.map((s) => s.cinemaId))]
    const options = ids
      .map((id) => {
        const c = getCinemaById(id)
        return c ? { id: c.id, name: c.name } : null
      })
      .filter((x): x is { id: string; name: string } => !!x)

    if (this.cinemaId) {
      this.cinemaId = resolveScheduleCinemaId(this.cinemaId)
    }
    let index = options.findIndex((o) => o.id === this.cinemaId)
    if (index < 0) index = 0
    this.cinemaId = options[index]?.id ?? this.cinemaId

    this.setData({ cinemaOptions: options, cinemaIndex: index })
  },

  resolveCinemaName(): string {
    const option = this.data.cinemaOptions[this.data.cinemaIndex]
    if (option) return option.name
    if (this.cinemaId) {
      return getCinemaById(resolveScheduleCinemaId(this.cinemaId))?.name ?? '影院'
    }
    return '全城影院'
  },

  onCinemaChange(e: WechatMiniprogram.PickerChange) {
    const index = Number(e.detail.value)
    const opt = this.data.cinemaOptions[index]
    if (!opt) return
    this.cinemaId = opt.id
    this.setData({ cinemaIndex: index })
    this.load()
  },

  goSeat(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    if (!id) return
    const slot = this.data.groups.flatMap((g) => g.items).find((s) => s.id === id)
    if (slot && remainingSeats(slot) <= 0) {
      wx.showToast({ title: '该场次已满座', icon: 'none' })
      return
    }
    wx.navigateTo({ url: `/pages/seat/seat?showtimeId=${id}` })
  },
})
