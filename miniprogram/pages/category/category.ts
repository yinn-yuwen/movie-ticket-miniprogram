import {
  CATEGORY_LIST,
  getStatusLabel,
  listByType,
  searchByTitle,
  typeLabels,
} from '../../utils/movieService'
import { canBuyMovie } from '../../utils/showtimeService'

type MovieRow = Movie & { typeLine: string; statusLabel: string; canBuy: boolean }
type MovieFilterKey = MovieTypeKey | 'all'

const DEBOUNCE_MS = 300

Page({
  data: {
    tabs: CATEGORY_LIST,
    activeKey: 'all' as MovieFilterKey,
    list: [] as MovieRow[],

    keyword: '',
    searched: false,
  },

  _timer: undefined as number | undefined,

  onLoad() {
    this.applyFilter(this.data.activeKey)
  },

  onTab(e: WechatMiniprogram.TouchEvent) {
    const key = e.currentTarget.dataset.key as MovieFilterKey
    if (!key || key === this.data.activeKey) return

    this.setData({ activeKey: key })

    const { keyword } = this.data
    if (keyword.trim()) {
      this.runSearch(keyword, key)
    } else {
      this.applyFilter(key)
    }
  },

  toRow(m: Movie): MovieRow {
    return {
      ...m,
      typeLine: typeLabels(m.types),
      statusLabel: getStatusLabel(m.status),
      canBuy: canBuyMovie(m),
    }
  },

  applyFilter(key: MovieFilterKey) {
    const list = listByType(key)
    this.setData({ list: list.map((m) => this.toRow(m)) })
  },

  onInput(e: WechatMiniprogram.Input) {
    const keyword = e.detail.value || ''
    this.setData({ keyword })

    if (this._timer) clearTimeout(this._timer)
    this._timer = setTimeout(() => {
      this.runSearch(keyword, this.data.activeKey)
    }, DEBOUNCE_MS) as unknown as number
  },

  onConfirm() {
    this.runSearch(this.data.keyword, this.data.activeKey)
  },

  runSearch(keyword: string, currentKey?: MovieFilterKey) {
    const q = keyword.trim()
    const activeKey = currentKey || this.data.activeKey

    if (!q) {
      this.applyFilter(activeKey)
      this.setData({ searched: false })
      return
    }

    let raw: Movie[]
    if (activeKey === 'all') {
      raw = searchByTitle(q)
    } else {
      const typeMovies = listByType(activeKey)
      raw = typeMovies.filter((m) => m.title.toLowerCase().includes(q.toLowerCase()))
    }

    this.setData({ list: raw.map((m) => this.toRow(m)), searched: true })
  },

  clear() {
    if (this._timer) clearTimeout(this._timer)
    this.setData({ keyword: '', searched: false })
    this.applyFilter(this.data.activeKey)
  },

  goDetail(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    if (!id) return
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` })
  },

  quickBuy(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    if (!id) return
    wx.navigateTo({ url: `/pages/showtime/showtime?movieId=${id}` })
  },

  onUnload() {
    if (this._timer) clearTimeout(this._timer)
  },
})