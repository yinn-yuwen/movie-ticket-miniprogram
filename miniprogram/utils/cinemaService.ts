import { CINEMAS } from '../data/cinemas'
import { SCHEDULE_CINEMA_IDS } from '../data/showtimes'
import {
  POI_KEYWORD,
  SEARCH_RADIUS,
  TENCENT_MAP_KEY,
  USE_TENCENT_POI,
} from '../config/map'

const EARTH_RADIUS_M = 6371000

export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function formatDistance(meters: number | undefined): string {
  if (meters == null || Number.isNaN(meters)) return ''
  if (meters < 1000) return `${Math.round(meters)}m`
  return `${(meters / 1000).toFixed(1)}km`
}

/** 按距离排序并补齐距离字段；scheduleId 决定点「查看排片」时进哪家影院 */
function withDistance(list: Cinema[], lat: number, lng: number): Cinema[] {
  return list
    .map((c, index) => ({
      ...c,
      scheduleId:
        c.scheduleId ||
        SCHEDULE_CINEMA_IDS[index % SCHEDULE_CINEMA_IDS.length],
      distance: haversineDistance(lat, lng, c.latitude, c.longitude),
    }))
    .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
}

/** POI 拉取失败或未配置 Key 时的兜底：使用内置演示影院 */
function fallbackCinemas(lat: number, lng: number): Cinema[] {
  return withDistance(CINEMAS, lat, lng)
}

function fetchTencentPOI(lat: number, lng: number): Promise<Cinema[]> {
  return new Promise((resolve, reject) => {
    if (!TENCENT_MAP_KEY) {
      reject(new Error('未配置 TENCENT_MAP_KEY'))
      return
    }
    const boundary = `nearby(${lat},${lng},${SEARCH_RADIUS},1)`
    wx.request({
      url: 'https://apis.map.qq.com/ws/place/v1/search',
      data: {
        keyword: POI_KEYWORD,
        boundary,
        page_size: 20,
        page_index: 1,
        key: TENCENT_MAP_KEY,
      },
      success: (res) => {
        const body = res.data as {
          status?: number
          message?: string
          data?: Array<{
            id?: string
            title?: string
            address?: string
            tel?: string
            location?: { lat?: number; lng?: number }
          }>
        }
        if (body.status !== 0 || !body.data) {
          reject(new Error(body.message || 'POI 请求失败'))
          return
        }
        const list: Cinema[] = body.data
          .filter((p) => p.location?.lat != null && p.location?.lng != null)
          .map((p, i) => {
            const latP = p.location!.lat!
            const lngP = p.location!.lng!
            return {
              id: String(p.id ?? `poi-${i}`),
              name: p.title || '电影院',
              address: p.address || '',
              latitude: latP,
              longitude: lngP,
              phone: p.tel,
              // 真实影院没有排片数据，按顺序映射到演示影院
              scheduleId: SCHEDULE_CINEMA_IDS[i % SCHEDULE_CINEMA_IDS.length],
            }
          })
        resolve(withDistance(list, lat, lng))
      },
      fail: (err) => reject(err),
    })
  })
}

export function getNearbyCinemas(lat: number, lng: number): Promise<Cinema[]> {
  if (!USE_TENCENT_POI) {
    return Promise.resolve(fallbackCinemas(lat, lng))
  }
  return fetchTencentPOI(lat, lng)
    .then((list) => (list.length ? list : fallbackCinemas(lat, lng)))
    .catch(() => {
      wx.showToast({ title: 'POI 加载失败，展示演示影院', icon: 'none' })
      return fallbackCinemas(lat, lng)
    })
}

export function cinemasToMarkers(
  cinemas: Cinema[],
  selectedId: string
): MapMarker[] {
  return cinemas.map((c, index) => ({
    id: index,
    latitude: c.latitude,
    longitude: c.longitude,
    title: c.name,
    width: 28,
    height: 28,
    callout: {
      content: c.name,
      display: selectedId === c.id ? 'ALWAYS' : 'BYCLICK',
      padding: 6,
      borderRadius: 4,
      fontSize: 12,
    },
  }))
}
