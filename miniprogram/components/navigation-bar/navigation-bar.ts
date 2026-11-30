Component({
  options: {
    multipleSlots: true, // 启用多 slot 支持（左/中/右）
  },

  properties: {
    extClass: {
      type: String,
      value: '',
    },
    title: {
      type: String,
      value: '',
    },
    background: {
      type: String,
      value: '',
    },
    color: {
      type: String,
      value: '',
    },
    /** 是否显示返回按钮（tabBar 页传 false） */
    back: {
      type: Boolean,
      value: true,
    },
    loading: {
      type: Boolean,
      value: false,
    },
    /** 显示/隐藏时是否使用透明度动画 */
    animated: {
      type: Boolean,
      value: true,
    },
    /** 隐藏时保留高度占位 */
    show: {
      type: Boolean,
      value: true,
      observer: '_showChange',
    },
    /** 返回的页面层数 */
    delta: {
      type: Number,
      value: 1,
    },
  },

  data: {
    displayStyle: '',
    ios: true,
    innerPaddingRight: '',
    leftWidth: '',
    safeAreaTop: '',
  },

  lifetimes: {
    attached() {
      // 胶囊按钮与安全区信息：优先使用新接口，低版本基础库回退到 getSystemInfoSync
      const rect = wx.getMenuButtonBoundingClientRect()
      const info =
        typeof wx.getWindowInfo === 'function' ? wx.getWindowInfo() : wx.getSystemInfoSync()
      const platform =
        typeof wx.getDeviceInfo === 'function'
          ? wx.getDeviceInfo().platform
          : wx.getSystemInfoSync().platform

      const isAndroid = platform === 'android'
      const isDevtools = platform === 'devtools'
      const statusBarHeight = info.statusBarHeight || 0
      const windowWidth = info.windowWidth

      this.setData({
        ios: !isAndroid,
        // 左侧容器与右侧胶囊等宽，保证标题真正居中
        innerPaddingRight: `padding-right: ${windowWidth - rect.left}px`,
        leftWidth: `width: ${windowWidth - rect.left}px`,
        safeAreaTop:
          isDevtools || isAndroid
            ? `height: calc(var(--height) + ${statusBarHeight}px); padding-top: ${statusBarHeight}px`
            : '',
      })
    },
  },

  methods: {
    _showChange(show: boolean) {
      const animated = this.data.animated
      this.setData({
        displayStyle: animated
          ? `opacity: ${show ? '1' : '0'};transition:opacity 0.5s;`
          : `display: ${show ? '' : 'none'}`,
      })
    },

    back() {
      const delta = this.data.delta
      // 分享/扫码直接进入内页时没有上一页，回退到首页而不是卡死
      if (getCurrentPages().length > 1) {
        wx.navigateBack({ delta })
      } else {
        wx.switchTab({ url: '/pages/home/home' })
      }
      this.triggerEvent('back', { delta })
    },
  },
})
