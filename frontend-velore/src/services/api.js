import axios from 'axios'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 12000,
})

export class ApiError extends Error {
  constructor(message, options = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = options.status ?? null
    this.isNetworkError = Boolean(options.isNetworkError)
  }
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function unwrapError(error) {
  return error.response?.data?.detail || error.message || 'Request failed'
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function request(config) {
  const attempts = config.retryCount ?? 2

  for (let attempt = 0; attempt <= attempts; attempt += 1) {
    try {
      const response = await api.request(config)
      return response.data
    } catch (error) {
      const isNetworkError = !error.response
      const isLastAttempt = attempt === attempts

      if (!isLastAttempt && isNetworkError) {
        await sleep(500 * (attempt + 1))
        continue
      }

      throw new ApiError(unwrapError(error), {
        status: error.response?.status ?? null,
        isNetworkError,
      })
    }
  }
}

export function registerUser(payload) {
  return request({ url: '/auth/register', method: 'post', data: payload })
}

export function loginUser(payload) {
  return request({ url: '/auth/login', method: 'post', data: payload })
}

export function forgotPassword(payload) {
  return request({ url: '/auth/forgot-password', method: 'post', data: payload })
}

export function resetPassword(payload) {
  return request({ url: '/auth/reset-password', method: 'post', data: payload })
}

export function fetchCurrentUser(token) {
  return request({ url: '/user/me', method: 'get', headers: authHeaders(token) })
}

export function fetchHome(token) {
  return request({ url: '/browse/home', method: 'get', headers: authHeaders(token) })
}

export function fetchMovies(token, page = 1) {
  return request({ url: '/browse/movies', method: 'get', params: { page }, headers: authHeaders(token) })
}

export function fetchSeries(token, page = 1) {
  return request({ url: '/browse/series', method: 'get', params: { page }, headers: authHeaders(token) })
}

export function searchMedia(token, query, page = 1) {
  return request({ url: '/browse/search', method: 'get', params: { query, page }, headers: authHeaders(token) })
}

export function fetchMediaDetails(token, mediaType, tmdbId) {
  return request({ url: `/browse/details/${mediaType}/${tmdbId}`, method: 'get', headers: authHeaders(token) })
}

export function fetchRecommendations(token, mediaType, tmdbId) {
  return request({ url: `/browse/recommended/${mediaType}/${tmdbId}`, method: 'get', headers: authHeaders(token) })
}

export function fetchMyList(token) {
  return request({ url: '/my-list', method: 'get', headers: authHeaders(token) })
}

export function addMyListItem(token, payload) {
  return request({ url: '/my-list', method: 'post', data: payload, headers: authHeaders(token) })
}

export function removeMyListItem(token, itemId) {
  return request({ url: `/my-list/${itemId}`, method: 'delete', headers: authHeaders(token) })
}

export function fetchWatchHistory(token) {
  return request({ url: '/watch-history', method: 'get', headers: authHeaders(token) })
}

export function startSession(token, payload) {
  return request({ url: '/start-session', method: 'post', data: payload, headers: authHeaders(token) })
}

export function endSession(token, payload) {
  return request({ url: '/end-session', method: 'post', data: payload, headers: authHeaders(token) })
}

export function predictRetention(token, payload) {
  return request({ url: '/predict-retention', method: 'post', data: payload, headers: authHeaders(token) })
}

export function fetchProfileOverview(token) {
  return request({ url: '/profile/overview', method: 'get', headers: authHeaders(token) })
}

export function fetchAnalyticsOverview(token) {
  return request({ url: '/analytics/overview', method: 'get', headers: authHeaders(token) })
}

export function fetchAdminOverview(token) {
  return request({ url: '/admin/overview', method: 'get', headers: authHeaders(token) })
}
