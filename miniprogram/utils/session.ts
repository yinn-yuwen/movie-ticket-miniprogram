import { isBackendEnabled } from './apiClient'
import { getUserId, getUserProfile } from './storage'

/** 是否已登录（本地已保存头像昵称） */
export function isLoggedIn(): boolean {
  return !!getUserProfile()
}

/** 是否具备下单所需完整登录态：本地资料 + 后端下发的 userId */
export function canPlaceOrder(): boolean {
  if (!getUserProfile()) return false
  if (!isBackendEnabled()) return true
  return !!getUserId()
}

/** 把本地登录态同步到全局，供「我的」等页面读取 */
export function syncGlobalUser() {
  const app = getApp<IAppOption>()
  app.globalData.userProfile = getUserProfile()
  app.globalData.userId = getUserId()
}

/**
 * 需要登录的操作统一走这里：
 * 未登录时弹窗引导去登录页，返回 false 表示调用方应中断后续逻辑。
 */
export function requireLogin(tip: string): boolean {
  if (isLoggedIn()) return true
  wx.showModal({
    title: '提示',
    content: tip,
    confirmText: '去登录',
    cancelText: '再看看',
    success: (r) => {
      if (r.confirm) wx.navigateTo({ url: '/pages/login/login' })
    },
  })
  return false
}
