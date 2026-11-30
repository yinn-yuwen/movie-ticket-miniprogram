import { getOrderById } from '../../utils/orderService'

Page({
  data: {
    order: null as Awaited<ReturnType<typeof getOrderById>> | null,
    loading: true,
  },

  async onLoad(query: Record<string, string | undefined>) {
    const id = query.id || ''
    if (!id) {
      this.setData({ loading: false })
      wx.showToast({ title: '订单不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
      return
    }
    try {
      const order = await getOrderById(id)
      if (!order) {
        this.setData({ loading: false })
        wx.showToast({ title: '订单不存在', icon: 'none' })
        setTimeout(() => wx.navigateBack(), 1500)
        return
      }
      this.setData({ order, loading: false })
    } catch {
      this.setData({ loading: false })
      wx.showToast({ title: '订单加载失败', icon: 'none' })
    }
  },

  goHome() {
    wx.switchTab({ url: '/pages/home/home' })
  },

  goMe() {
    wx.switchTab({ url: '/pages/me/me' })
  },

  copyOrderId() {
    const order = this.data.order
    if (!order) return
    wx.setClipboardData({
      data: order.id,
      success: () => wx.showToast({ title: '订单号已复制', icon: 'none' }),
    })
  },
})
