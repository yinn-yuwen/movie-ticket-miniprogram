import {
  getBanners,
  getRankingList,
  getStatusLabel,
  listByStatus,
  typeLabels,
} from '../../utils/movieService'

type MovieRow = Movie & { typeLine: string; statusLabel: string }

Page({
  data: {
    banners: [] as Movie[],
    tabKey: 'now_showing' as MovieStatus,
    tabList: [
      { key: 'now_showing' as MovieStatus, label: '正在热映' },
      { key: 'presale' as MovieStatus, label: '预售' },
      { key: 'coming_soon' as MovieStatus, label: '即将上映' },
    ],
    movies: [] as MovieRow[],
    ranking: [] as MovieRow[],
  },
  onLoad() {
    this.refresh()
  },
  onShow() {
    this.refresh()
  },
  refresh() {
    const withLine = (m: Movie): MovieRow => ({
      ...m,
      typeLine: typeLabels(m.types),
      statusLabel: getStatusLabel(m.status),
    })
    this.applyTab(this.data.tabKey, withLine)
    this.setData({
      banners: getBanners(),
      ranking: getRankingList(10).map(withLine),
    })
  },
  applyTab(key: MovieStatus, withLine?: (m: Movie) => MovieRow) {
    const map = withLine ?? ((m: Movie): MovieRow => ({
      ...m,
      typeLine: typeLabels(m.types),
      statusLabel: getStatusLabel(m.status),
    }))
    this.setData({
      tabKey: key,
      movies: listByStatus(key).map(map),
    })
  },
  onTab(e: WechatMiniprogram.TouchEvent) {
    const key = e.currentTarget.dataset.key as MovieStatus
    if (!key || key === this.data.tabKey) return
    this.applyTab(key)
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
})
