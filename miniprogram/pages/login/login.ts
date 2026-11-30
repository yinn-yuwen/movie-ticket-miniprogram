import { login } from '../../utils/backendApi'
import { isBackendEnabled } from '../../utils/apiClient'
import {
  getOrCreateOpenId,
  getUserProfile,
  setUserId,
  setUserProfile,
  syncFavoritesFromBackend,
  syncRemindersFromBackend,
} from '../../utils/storage'
import { syncGlobalUser } from '../../utils/session'

const defaultAvatarUrl =
  'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

Page({
  data: {
    defaultAvatarUrl,
    userInfo: {
      avatarUrl: defaultAvatarUrl,
      nickName: '',
    },
    /** 后端登录请求进行中，用于禁用按钮防止重复提交 */
    submitting: false,
  },

  onLoad() {
    // 回填上次填过的昵称头像，方便修改
    const saved = getUserProfile()
    if (saved) {
      this.setData({ userInfo: { ...saved } })
    }
  },

  onChooseAvatar(e: WechatMiniprogram.CustomEvent) {
    const avatarUrl = (e.detail as { avatarUrl?: string }).avatarUrl
    if (!avatarUrl) return
    this.setData({ 'userInfo.avatarUrl': avatarUrl })
  },

  onNickInput(e: WechatMiniprogram.Input) {
    this.setData({ 'userInfo.nickName': e.detail.value })
  },

  /** 微信昵称输入框失焦时可能只触发 change，这里兜底同步一次 */
  onNickChange(e: WechatMiniprogram.Input) {
    this.setData({ 'userInfo.nickName': e.detail.value })
  },

  saveProfile() {
    if (this.data.submitting) return

    const nickName = (this.data.userInfo.nickName || '').trim()
    const avatarUrl = this.data.userInfo.avatarUrl
    if (!nickName) {
      wx.showToast({ title: '请填写昵称', icon: 'none' })
      return
    }
    if (!avatarUrl) {
      wx.showToast({ title: '请选择头像', icon: 'none' })
      return
    }

    const profile: UserProfile = { nickName, avatarUrl }

    if (!isBackendEnabled()) {
      this.finishLogin(profile)
      return
    }

    this.setData({ submitting: true })
    wx.showLoading({ title: '登录中', mask: true })
    // 用稳定的本地 openId 换账号，避免每次 wx.login 的 code 变化导致重复建号
    const openId = getOrCreateOpenId()
    wx.login({
      success: (res) => {
        login(res.code || 'guest', profile.nickName, profile.avatarUrl, openId)
          .then((r) => {
            setUserId(r.userId)
            this.finishLogin(profile)
          })
          .catch((err: Error) => {
            wx.hideLoading()
            this.setData({ submitting: false })
            wx.showModal({
              title: '登录失败',
              content: `${err.message || '无法连接后端'}\n请确认 server 已启动、config/api.ts 地址正确。`,
              showCancel: false,
            })
          })
      },
      fail: () => {
        wx.hideLoading()
        this.setData({ submitting: false })
        wx.showToast({ title: '获取微信登录态失败', icon: 'none' })
      },
    })
  },

  async finishLogin(profile: UserProfile) {
    setUserProfile(profile)
    syncGlobalUser()

    // 登录后立即拉取该账号的收藏/提醒，保证页面状态一致
    if (isBackendEnabled()) {
      await Promise.all([
        syncFavoritesFromBackend().catch(() => undefined),
        syncRemindersFromBackend().catch(() => undefined),
      ])
      wx.hideLoading()
      this.setData({ submitting: false })
    }

    wx.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(() => {
      if (getCurrentPages().length > 1) {
        wx.navigateBack()
      } else {
        wx.switchTab({ url: '/pages/me/me' })
      }
    }, 600)
  },
})
