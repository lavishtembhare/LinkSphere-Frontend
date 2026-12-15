// src/utils/url.js
export const getBackendBaseUrl = () => {
  const configured =
    import.meta.env.VITE_BACKEND_URL ||
    (import.meta.env.DEV ? 'http://localhost:8080' : window.location.origin)
  return configured.replace(/\/+$/, '')
}

export const getFullShortUrl = (shortSlug = '') => {
  return `${getBackendBaseUrl()}/${shortSlug}`
}