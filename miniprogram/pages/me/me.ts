import { isBackendEnabled } from '../../utils/apiClient'
import { getMovieById, typeLabels } from '../../utils/movieService'
import { loadOrders } from '../../utils/orderService'
import {
  getUserProfile,
  listFavoriteMovieIds,
  logoutLocal,
  syncFavoritesFromBackend,
  toggleFavorite,
} from '../../utils/storage'
import { syncGlobalUser } from '../../utils/session'

type FavRow = Movie & { typeLine: string }

Page({
  data: {
    userInfo: {
      avatarUrl: '',
      nickName: '',
    },
    favorites: [] as FavRow[],
    orders: [] as Awaited<ReturnType<typeof loadOrders>>,
    orderCount: 0,
    favCount: 0,
  },

  onShow() {
    this.refresh()
  },

  async onPullDownRefresh() {
    await this.refresh()
    wx.stopPullDownRefresh()
  },

  async refresh() {
    const profile = getUserProfile()
    if (!profile) {
      this.setData({
        userInfo: { avatarUrl: '', nickName: '' },
        favorites: [],
        orders: [],
        orderCount: 0,
        favCount: 0,
      })
      return
    }
    this.setData({ userInfo: { avatarUrl: profile.avatarUrl, nickName: profile.nickName } })
    await this.refreshFavorites()
    await this.refreshOrders()
  },

  goLogin() {
    wx.navigateTo({ url: '/pages/login/login' })
  },

  async refreshFavorites() {
    if (isBackendEnabled()) {
      await syncFavoritesFromBackend().catch(() => undefined)
    }
    const rows: FavRow[] = []
    for (const id of listFavoriteMovieIds()) {
      const m = getMovieById(id)
      if (m) rows.push({ ...m, typeLine: typeLabels(m.types) })
    }
    this.setData({ favorites: rows, favCount: rows.length })
  },

  async refreshOrders() {
    try {
      const orders = await loadOrders()
      this.setData({ orders, orderCount: orders.length })
    } catch {
      this.setData({ orders: [], orderCount: 0 })
    }
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '退出后本机仍保留演示数据，重新登录可继续查看订单。',
      success: (r) => {
        if (!r.confirm) return
        logoutLocal()
        syncGlobalUser()
        this.setData({
          userInfo: { avatarUrl: '', nickName: '' },
          favorites: [],
          orders: [],
          orderCount: 0,
          favCount: 0,
        })
        wx.showToast({ title: '已退出', icon: 'none' })
      },
    })
  },

  goDetail(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    if (!id) return
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` })
  },

  async removeFav(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    if (!id) return
    try {
      await toggleFavorite(id)
      await this.refreshFavorites()
      wx.showToast({ title: '已取消收藏', icon: 'none' })
    } catch {
      wx.showToast({ title: '操作失败，请稍后再试', icon: 'none' })
    }
  },

  goOrder(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    if (!id) return
    wx.navigateTo({ url: `/pages/order-detail/order-detail?id=${id}` })
  },

  goHome() {
    wx.switchTab({ url: '/pages/home/home' })
  },
})
