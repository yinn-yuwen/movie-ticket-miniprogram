import { isBackendEnabled } from './utils/apiClient'
import { initMoviesFromBackend } from './utils/movieService'
import { getUserId, getUserProfile } from './utils/storage'

App<IAppOption>({
  globalData: {
    userProfile: null,
    userId: null,
    pendingCinemaMovieId: null,
    pendingCinemaMovieTitle: null,
  },

  onLaunch() {
    // 恢复本地登录态，供各页面「我的」「收藏」「订单」使用
    this.globalData.userProfile = getUserProfile()
    this.globalData.userId = getUserId()

    if (isBackendEnabled()) {
      // 后端可用时用数据库影片覆盖本地 Mock；失败则自动退回本地数据
      initMoviesFromBackend()
        .then(() => {
          // 首屏可能已经按 Mock 数据渲染，这里通知当前页面刷新一次
          const pages = getCurrentPages()
          const current = pages[pages.length - 1] as unknown as { refresh?: () => void }
          if (current && typeof current.refresh === 'function') {
            current.refresh()
          }
        })
        .catch((err) => {
          console.warn('加载影片失败，使用本地 Mock 数据', err)
        })
    }
  },
})
