/// <reference types="miniprogram-api-typings" />

/** 影片类型 key，与 Mock 数据一致 */
type MovieTypeKey = 'action' | 'comedy' | 'sci-fi' | 'romance' | 'mystery' | 'animation'

type MovieStatus = 'now_showing' | 'coming_soon' | 'presale'

interface Movie {
  id: string
  title: string
  cover: string
  types: MovieTypeKey[]
  year: string
  region: string
  rating: number
  summary: string
  /** 需在小程序后台配置 downloadFile / request 合法域名，见官方文档「网络」 */
  videoUrl: string
  /** 上映状态：控制首页分区与是否可购票 */
  status: MovieStatus
  /** 片长（分钟） */
  duration?: number
  /** 是否参与首页轮播 */
  banner?: boolean
  initialComments?: Comment[]
}

interface Showtime {
  id: string
  movieId: string
  cinemaId: string
  date: string
  startTime: string
  hall: string
  language: string
  price: number
  seatRows: number
  seatCols: number
  soldSeats: string[]
}

type OrderStatus = 'pending' | 'paid' | 'cancelled'

interface Order {
  id: string
  movieId: string
  cinemaId: string
  showtimeId: string
  seats: string[]
  totalPrice: number
  status: OrderStatus
  createdAt: string
}

interface Comment {
  author: string
  content: string
  time: string
}

interface UserProfile {
  nickName: string
  avatarUrl: string
}

interface Cinema {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
  phone?: string
  /** 与用户位置的距离（米） */
  distance?: number
  /** 排片/购票使用的 Mock 影院 ID（POI 映射） */
  scheduleId?: string
}

/**
 * `<map>` 组件的 marker 结构。
 * 微信官方 typings 并未导出该类型，这里按官方文档补一份最小可用的定义：
 * https://developers.weixin.qq.com/miniprogram/dev/component/map.html
 */
interface MapMarker {
  id: number
  latitude: number
  longitude: number
  title?: string
  iconPath?: string
  width?: number | string
  height?: number | string
  zIndex?: number
  callout?: {
    content: string
    color?: string
    fontSize?: number
    borderRadius?: number
    borderWidth?: number
    borderColor?: string
    bgColor?: string
    padding?: number
    display?: 'BYCLICK' | 'ALWAYS'
    textAlign?: 'left' | 'right' | 'center'
  }
}

interface IAppOption {
  globalData: {
    userProfile: UserProfile | null
    userId: number | null
    pendingCinemaMovieId: string | null
    pendingCinemaMovieTitle: string | null
  }
}
