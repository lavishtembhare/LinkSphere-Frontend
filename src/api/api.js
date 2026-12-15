import axios from 'axios'

export const API_BASE_URL = import.meta.env.DEV
  ? ''
  : (import.meta.env.VITE_BACKEND_URL || '').replace(/\/+$/, '')

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

export const cleanBearerToken = (rawToken) =>
  rawToken ? rawToken.replace(/^Bearer\s+/i, '').replace(/["']/g, '').trim() : ''

api.interceptors.request.use(
  (config) => {
    const rawToken = localStorage.getItem('token')
    if (rawToken && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${cleanBearerToken(rawToken)}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((promise) => {
    if (error) promise.reject(error)
    else promise.resolve(token)
  })
  failedQueue = []
}

export const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem('refreshToken')
  if (!refreshToken) {
    throw new Error('No refresh token available')
  }

  const { data } = await axios.post(
    `${API_BASE_URL}/api/auth/public/refresh`,
    {},
    {
      headers: {
        Authorization: `Bearer ${cleanBearerToken(refreshToken)}`,
      },
    }
  )

  const newAccessToken = cleanBearerToken(data?.token || data?.accessToken || '')
  if (!newAccessToken) {
    throw new Error('No access token returned by refresh endpoint')
  }

  localStorage.setItem('token', newAccessToken)
  window.dispatchEvent(new CustomEvent('auth:token-refreshed', { detail: { token: newAccessToken } }))
  return newAccessToken
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (!error.response) return Promise.reject(error)

    const is401 = error.response.status === 401
    const isPublicAuthUrl = originalRequest.url?.includes('/api/auth/public/')

    if (is401 && !originalRequest._retry && !isPublicAuthUrl) {
      const refreshToken = localStorage.getItem('refreshToken')
      if (!refreshToken) {
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        window.dispatchEvent(new Event('auth:cleared'))
        window.location.href = '/login'
        return Promise.reject(error)
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const newAccessToken = await refreshAccessToken()
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        processQueue(null, newAccessToken)
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        window.dispatchEvent(new Event('auth:cleared'))
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default api