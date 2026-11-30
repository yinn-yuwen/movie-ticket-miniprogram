export interface LatLng {
  latitude: number
  longitude: number
}

export function getUserLocation(): Promise<LatLng | null> {
  return new Promise((resolve) => {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        resolve({ latitude: res.latitude, longitude: res.longitude })
      },
      fail: () => {
        wx.getSetting({
          success: (setting) => {
            const denied = setting.authSetting['scope.userLocation'] === false
            if (denied) {
              wx.showModal({
                title: '需要位置权限',
                content: '请在设置中开启位置信息，以查找附近电影院',
                confirmText: '去设置',
                success: (r) => {
                  if (r.confirm) {
                    wx.openSetting({
                      complete: () => resolve(null),
                    })
                  } else {
                    resolve(null)
                  }
                },
              })
            } else {
              wx.showToast({ title: '定位失败', icon: 'none' })
              resolve(null)
            }
          },
          fail: () => resolve(null),
        })
      },
    })
  })
}
