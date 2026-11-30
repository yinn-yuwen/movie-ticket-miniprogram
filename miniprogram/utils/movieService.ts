import { MOVIES } from '../data/movies'
import { isBackendEnabled } from './apiClient'
import { fetchComments, fetchMovies } from './backendApi'
import { getStoredCommentsMap } from './storage'

export const CATEGORY_LIST: { key: MovieTypeKey | 'all'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'action', label: '动作' },
  { key: 'comedy', label: '喜剧' },
  { key: 'sci-fi', label: '科幻' },
  { key: 'romance', label: '爱情' },
  { key: 'mystery', label: '悬疑' },
  { key: 'animation', label: '动画' },
]

let moviesCache: Movie[] | null = null

export function setMoviesCache(list: Movie[]) {
  moviesCache = list
}

function allMovies(): Movie[] {
  return moviesCache || MOVIES
}

export async function initMoviesFromBackend(): Promise<void> {
  if (!isBackendEnabled()) return
  const list = await fetchMovies()
  setMoviesCache(list)
}

export function typeLabels(types: MovieTypeKey[]): string {

  const map = Object.fromEntries(
    CATEGORY_LIST.filter(item => item.key !== 'all').map((c) => [c.key, c.label])
  ) as Record<MovieTypeKey, string>
  return types.map((t) => map[t]).join(' · ')
}

export function getMovieById(id: string): Movie | undefined {
  return allMovies().find((m) => m.id === id)
}


export function listByType(type: MovieTypeKey | 'all'): Movie[] {

  if (type === 'all') {
    return allMovies()
  }

  return allMovies().filter((m) => m.types.includes(type))
}

export function searchByTitle(q: string): Movie[] {
  const s = q.trim().toLowerCase()
  if (!s) return []
  return allMovies().filter((m) => m.title.toLowerCase().includes(s))
}

export function getBanners(): Movie[] {
  const flagged = allMovies().filter((m) => m.banner)
  if (flagged.length) return flagged
  return allMovies().slice(0, 3)
}

export function getRankingList(limit = 10): Movie[] {
  return [...allMovies()].sort((a, b) => b.rating - a.rating).slice(0, limit)
}

export function listByStatus(status: MovieStatus): Movie[] {
  return allMovies().filter((m) => m.status === status)
}

export function getStatusLabel(status: MovieStatus): string {
  const map: Record<MovieStatus, string> = {
    now_showing: '热映',
    coming_soon: '即将上映',
    presale: '预售',
  }
  return map[status]
}

export function getHomeSections(): { title: string; movies: Movie[] }[] {

  return CATEGORY_LIST.filter(item => item.key !== 'all').map(({ key, label }) => ({
    title: `${label}精选`,
    movies: listByType(key as MovieTypeKey).slice(0, 6),
  }))
}

export function getCommentsForMovie(movieId: string): Comment[] {
  const movie = getMovieById(movieId)
  const initial = movie?.initialComments ? [...movie.initialComments] : []
  const stored = getStoredCommentsMap()[movieId] || []
  return [...initial, ...stored]
}

export async function loadCommentsForMovie(movieId: string): Promise<Comment[]> {
  if (isBackendEnabled()) {
    return fetchComments(movieId)
  }
  return getCommentsForMovie(movieId)
}