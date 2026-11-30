import { API_BASE_URL, USE_BACKEND } from '../config/api'

export interface ApiResult<T> {
  code: number
  message: string
  data: T
}

export function isBackendEnabled(): boolean {
  return USE_BACKEND
}

export function request<T>(options: {
  url: string
  method?: 'GET' | 'POST'
  data?: Record<string, unknown>
}): Promise<T> {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${API_BASE_URL}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header: { 'content-type': 'application/json' },
      success: (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`))
          return
        }
        const body = res.data as ApiResult<T>
        if (!body || typeof body.code !== 'number') {
          reject(new Error('后端返回格式异常，请确认服务已启动'))
          return
        }
        if (body.code !== 0) {
          reject(new Error(body.message || '请求失败'))
          return
        }
        resolve(body.data)
      },
      fail: (err) => {
        const msg = (err as WechatMiniprogram.GeneralCallbackResult).errMsg || ''
        if (msg.includes('url not in domain list')) {
          reject(new Error('未勾选「不校验合法域名」或 API 地址不可达'))
        } else if (msg.includes('fail')) {
          reject(new Error('无法连接后端，请确认已运行 server 且地址正确'))
        } else {
          reject(new Error(msg || '网络请求失败'))
        }
      },
    })
  })
}
