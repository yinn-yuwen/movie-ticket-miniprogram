import { isBackendEnabled } from './apiClient'
import {
  addCommentApi,
  fetchFavoriteIds,
  fetchRemindIds,
  toggleFavoriteApi,
  toggleRemindApi,
} from './backendApi'

export const STORAGE_USER_PROFILE = 'userProfile'
export const STORAGE_FAVORITE_IDS = 'favoriteIds'
export const STORAGE_COMMENTS = 'commentsByMovieId'
export const STORAGE_ORDERS = 'orders'
export const STORAGE_SOLD_SEATS = 'soldSeatsByShowtimeId'
export const STORAGE_REMIND_IDS = 'remindMovieIds'
export const STORAGE_USER_ID = 'userId'
export const STORAGE_OPEN_ID = 'openId'

let favoriteIdsCache: string[] | null = null
let remindIdsCache: string[] | null = null

/**
 * 游客身份标识：本地生成一次后长期复用。
 * 后端用它当作 openId（真实项目应换成 wx.login + code2Session 换取的 openId），
 * 保证「退出后重新登录」还能看到同一个账号的订单与收藏。
 */
export function getOrCreateOpenId(): string {
  try {
    const saved = wx.getStorageSync(STORAGE_OPEN_ID) as string | ''
    if (saved && typeof saved === 'string') return saved
  } catch {
    // 读取失败时重新生成
  }
  const random =
    Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
  const openId = `dev-${random}`
  try {
    wx.setStorageSync(STORAGE_OPEN_ID, openId)
  } catch {
    // 存储不可用时仍返回临时 id，不做持久化
  }
  return openId
}

/** 退出登录时清掉内存缓存，避免切换账号后仍显示上一个账号的收藏 */
export function clearUserCaches() {
  favoriteIdsCache = null
  remindIdsCache = null
}

export function getUserId(): number | null {
  try {
    const v = wx.getStorageSync(STORAGE_USER_ID) as number | ''
    return typeof v === 'number' && v > 0 ? v : null
  } catch {
    return null
  }
}

export function setUserId(id: number | null) {
  if (id == null) {
    wx.removeStorageSync(STORAGE_USER_ID)
    return
  }
  wx.setStorageSync(STORAGE_USER_ID, id)
}

export function getUserProfile(): UserProfile | null {
  try {
    const v = wx.getStorageSync(STORAGE_USER_PROFILE) as UserProfile | ''
    return v && typeof v === 'object' ? v : null
  } catch {
    return null
  }
}

export function setUserProfile(p: UserProfile | null) {
  if (!p) {
    wx.removeStorageSync(STORAGE_USER_PROFILE)
    return
  }
  wx.setStorageSync(STORAGE_USER_PROFILE, p)
}

/** 退出登录：清掉本地登录态与内存缓存（不动本地订单/收藏原始数据） */
export function logoutLocal() {
  setUserProfile(null)
  setUserId(null)
  clearUserCaches()
}

export function getFavoriteIds(): string[] {
  try {
    const v = wx.getStorageSync(STORAGE_FAVORITE_IDS) as string[] | ''
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export function setFavoriteIds(ids: string[]) {
  wx.setStorageSync(STORAGE_FAVORITE_IDS, ids)
}

export async function syncFavoritesFromBackend(): Promise<void> {
  const uid = getUserId()
  if (!uid || !isBackendEnabled()) {
    favoriteIdsCache = null
    return
  }
  favoriteIdsCache = await fetchFavoriteIds(uid)
}

export function listFavoriteMovieIds(): string[] {
  if (favoriteIdsCache) return favoriteIdsCache
  return getFavoriteIds()
}

export function isFavorite(id: string): boolean {
  return listFavoriteMovieIds().includes(id)
}

export async function toggleFavorite(id: string): Promise<boolean> {
  const uid = getUserId()
  if (uid && isBackendEnabled()) {
    const r = await toggleFavoriteApi(uid, id)
    await syncFavoritesFromBackend()
    return r.on
  }
  const ids = getFavoriteIds()
  const i = ids.indexOf(id)
  if (i >= 0) {
    ids.splice(i, 1)
    setFavoriteIds(ids)
    return false
  }
  ids.unshift(id)
  setFavoriteIds(ids)
  return true
}

type CommentsMap = Record<string, Comment[]>

export function getStoredCommentsMap(): CommentsMap {
  try {
    const v = wx.getStorageSync(STORAGE_COMMENTS) as CommentsMap | ''
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

export function appendComment(movieId: string, c: Comment) {
  const map = getStoredCommentsMap()
  const list = map[movieId] ? [...map[movieId]] : []
  list.push(c)
  map[movieId] = list
  wx.setStorageSync(STORAGE_COMMENTS, map)
}

export async function appendCommentAsync(movieId: string, c: Comment): Promise<void> {
  const uid = getUserId()
  if (uid && isBackendEnabled()) {
    await addCommentApi(uid, movieId, c.author, c.content)
    return
  }
  appendComment(movieId, c)
}

export function getOrders(): Order[] {
  try {
    const v = wx.getStorageSync(STORAGE_ORDERS) as Order[] | ''
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export function saveOrders(orders: Order[]) {
  wx.setStorageSync(STORAGE_ORDERS, orders)
}

type SoldSeatsMap = Record<string, string[]>

export function getSoldSeatsMap(): SoldSeatsMap {
  try {
    const v = wx.getStorageSync(STORAGE_SOLD_SEATS) as SoldSeatsMap | ''
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

export function getUserSoldSeats(showtimeId: string): string[] {
  return getSoldSeatsMap()[showtimeId] || []
}

export function markSeatsSold(showtimeId: string, seats: string[]) {
  const map = getSoldSeatsMap()
  const prev = map[showtimeId] || []
  const merged = [...new Set([...prev, ...seats])]
  map[showtimeId] = merged
  wx.setStorageSync(STORAGE_SOLD_SEATS, map)
}

export function getRemindIds(): string[] {
  try {
    const v = wx.getStorageSync(STORAGE_REMIND_IDS) as string[] | ''
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export async function syncRemindersFromBackend(): Promise<void> {
  const uid = getUserId()
  if (!uid || !isBackendEnabled()) {
    remindIdsCache = null
    return
  }
  remindIdsCache = await fetchRemindIds(uid)
}

export function isReminded(movieId: string): boolean {
  if (remindIdsCache) return remindIdsCache.includes(movieId)
  return getRemindIds().includes(movieId)
}

export async function toggleRemind(movieId: string): Promise<boolean> {
  const uid = getUserId()
  if (uid && isBackendEnabled()) {
    const r = await toggleRemindApi(uid, movieId)
    await syncRemindersFromBackend()
    return r.on
  }
  const ids = getRemindIds()
  const i = ids.indexOf(movieId)
  if (i >= 0) {
    ids.splice(i, 1)
    wx.setStorageSync(STORAGE_REMIND_IDS, ids)
    return false
  }
  ids.unshift(movieId)
  wx.setStorageSync(STORAGE_REMIND_IDS, ids)
  return true
}
