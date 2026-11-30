import { DEFAULT_MAP_CENTER } from '../../data/cinemas'
import {
  cinemasToMarkers,
  formatDistance,
  getNearbyCinemas,
} from '../../utils/cinemaService'
import { getUserLocation } from '../../utils/location'
import { hasOwnSchedule, resolveScheduleCinemaId } from '../../utils/showtimeService'

type CinemaRow = Cinema & { distanceLine: string }

Page({
  data: {
    latitude: DEFAULT_MAP_CENTER.latitude,
    longitude: DEFAULT_MAP_CENTER.longitude,
    scale: 14,
    markers: [] as MapMarker[],
    cinemas: [] as CinemaRow[],
    selectedId: '',
    movieHint: '',
    locationOk: false,
    loading: false,
  },
  mapCtx: null as WechatMiniprogram.MapContext | null,

  onLoad() {
    this.mapCtx = wx.createMapContext('cinemaMap')
    this.consumeMovieHint()
    this.loadCinemas()
  },

  onShow() {
    this.consumeMovieHint()
  },

  consumeMovieHint() {
    const app = getApp<IAppOption>()
    const title = app.globalData.pendingCinemaMovieTitle
    this.setData({ movieHint: title || '' })
  },

  onHide() {
    const app = getApp<IAppOption>()
    app.globalData.pendingCinemaMovieId = null
    app.globalData.pendingCinemaMovieTitle = null
    this.setData({ movieHint: '' })
  },

  async loadCinemas() {
    this.setData({ loading: true })
    const loc = await getUserLocation()
    const lat = loc?.latitude ?? DEFAULT_MAP_CENTER.latitude
    const lng = loc?.longitude ?? DEFAULT_MAP_CENTER.longitude
    const locationOk = !!loc

    if (!loc) {
      wx.showToast({ title: '使用默认位置展示', icon: 'none' })
    }

    try {
      const raw = await getNearbyCinemas(lat, lng)
      const cinemas: CinemaRow[] = raw.map((c) => {
        const row: CinemaRow = {
          id: c.id,
          name: c.name,
          address: c.address,
          latitude: c.latitude,
          longitude: c.longitude,
          phone: c.phone,
          scheduleId: c.scheduleId,
          distance: c.distance,
          distanceLine: formatDistance(c.distance),
        }
        return row
      })
      const selectedId = cinemas[0]?.id ?? ''
      this.setData({
        latitude: lat,
        longitude: lng,
        locationOk,
        cinemas,
        selectedId,
        markers: cinemasToMarkers(raw, selectedId),
        loading: false,
      })
      this.fitMapToCinemas(raw, lat, lng)
    } catch {
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  fitMapToCinemas(cinemas: Cinema[], centerLat: number, centerLng: number) {
    if (!this.mapCtx) return
    const points = cinemas.map((c) => ({
      latitude: c.latitude,
      longitude: c.longitude,
    }))
    points.push({ latitude: centerLat, longitude: centerLng })
    if (points.length > 1) {
      this.mapCtx.includePoints({
        points,
        padding: [40, 40, 40, 40],
      })
    }
  },

  onRelocate() {
    this.loadCinemas()
  },

  onMarkerTap(e: WechatMiniprogram.MarkerTap) {
    const index = Number(e.detail.markerId)
    const cinema = this.data.cinemas[index]
    if (cinema) this.selectCinema(cinema.id)
  },

  onCinemaTap(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    this.selectCinema(id)
  },

  onNavTap(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    const cinema = this.data.cinemas.find((c) => c.id === id)
    if (cinema) this.openNavigation(cinema)
  },

  goSchedule(e: WechatMiniprogram.TouchEvent) {
    const cinemaId = e.currentTarget.dataset.id as string
    if (!cinemaId) return
    const cinema = this.data.cinemas.find((c) => c.id === cinemaId)
    const scheduleId = resolveScheduleCinemaId(cinema?.scheduleId ?? cinemaId)
    if (!hasOwnSchedule(scheduleId)) {
      wx.showToast({ title: '该影院暂无排片', icon: 'none' })
      return
    }
    if (cinema?.scheduleId && cinema.scheduleId !== cinemaId) {
      wx.showToast({ title: '演示数据：展示演示影院场次', icon: 'none' })
    }
    const app = getApp<IAppOption>()
    const movieId = app.globalData.pendingCinemaMovieId || ''
    let url = `/pages/showtime/showtime?cinemaId=${scheduleId}`
    if (movieId) url += `&movieId=${movieId}`
    wx.navigateTo({ url })
  },

  selectCinema(id: string) {
    const raw: Cinema[] = this.data.cinemas.map((c) => ({
      id: c.id,
      name: c.name,
      address: c.address,
      latitude: c.latitude,
      longitude: c.longitude,
      phone: c.phone,
      scheduleId: c.scheduleId,
      distance: c.distance,
    }))
    this.setData({
      selectedId: id,
      markers: cinemasToMarkers(raw, id),
    })
  },

  openNavigation(cinema: Cinema) {
    wx.openLocation({
      latitude: cinema.latitude,
      longitude: cinema.longitude,
      name: cinema.name,
      address: cinema.address,
      scale: 16,
    })
  },
})
