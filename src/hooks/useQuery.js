// src/hooks/useQuery.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api/api'

export const useTotalClicks = (startDate, endDate, enabled = true) => {
  return useQuery({
    queryKey: ['url-totalClicks', startDate, endDate],
    queryFn: async () => {
      const res = await api.get('/api/urls/totalClicks', {
        params: { startDate, endDate },
      })

      if (res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
        return Object.entries(res.data)
          .map(([date, clickCount]) => ({
            date,
            clickCount: Number(clickCount),
          }))
          .sort((a, b) => a.date.localeCompare(b.date))
      }

      return Array.isArray(res.data) ? res.data : []
    },
    enabled,
    staleTime: 1000 * 60 * 2,
  })
}

export const useTotalClicksSummary = (startDate, endDate, enabled = true) => {
  return useQuery({
    queryKey: ['url-totalClicks-summary', startDate, endDate],
    queryFn: async () => {
      if (!startDate || !endDate) return ''
      const res = await api.get('/api/urls/totalClicks/summary', {
        params: { startDate, endDate },
      })
      if (typeof res.data === 'string') return res.data
      return res.data?.summary || ''
    },
    enabled: Boolean(enabled && startDate && endDate),
    staleTime: 1000 * 60 * 5,
  })
}

export const useMyUrls = (enabled = true) => {
  return useQuery({
    queryKey: ['my-urls'],
    queryFn: async () => {
      const res = await api.get('/api/urls/myurls')
      return Array.isArray(res.data) ? res.data : []
    },
    enabled,
    staleTime: 1000 * 60 * 2,
    // Poll briefly while a newly created link awaits async preview scraping
    refetchInterval: (query) => {
      const urls = query.state.data
      if (!Array.isArray(urls)) return false
      const now = Date.now()
      const awaitingPreview = urls.some((u) => {
        if (u.previewTitle || u.previewDescription || !u.createdDate) return false
        const ageMs = now - new Date(u.createdDate).getTime()
        return ageMs >= 0 && ageMs < 20_000
      })
      return awaitingPreview ? 3000 : false
    },
  })
}

export const useSearchUrls = (query, enabled = false) => {
  return useQuery({
    queryKey: ['my-urls-search', query],
    queryFn: async () => {
      if (!query.trim()) return []
      const res = await api.get('/api/urls/search', {
        params: { query },
      })
      return Array.isArray(res.data) ? res.data : []
    },
    enabled: Boolean(enabled && query.trim()),
    staleTime: 1000 * 60 * 1,
  })
}

export const useUrlAnalytics = (shortUrl, startDateStr, endDateStr, enabled = true) => {
  return useQuery({
    queryKey: ['url-analytics', shortUrl, startDateStr, endDateStr],
    queryFn: async () => {
      if (!shortUrl) return { timeline: [], raw: [] }

      const res = await api.get(`/api/urls/analytics/${shortUrl}`, {
        params: {
          startDate: `${startDateStr}T00:00:00`,
          endDate: `${endDateStr}T23:59:59`,
        },
      })

      const rawEvents = Array.isArray(res.data) ? res.data : []
      const aggregated = rawEvents.reduce((acc, curr) => {
        const dateKey = curr.clickDate ? curr.clickDate.split('T')[0] : 'Recent'
        acc[dateKey] = (acc[dateKey] || 0) + (curr.count || 1)
        return acc
      }, {})

      const timeline = Object.entries(aggregated)
        .map(([date, clickCount]) => ({ date, clickCount }))
        .sort((a, b) => a.date.localeCompare(b.date))

      return { timeline, raw: rawEvents }
    },
    enabled: Boolean(enabled && shortUrl),
    staleTime: 1000 * 60 * 2,
  })
}

export const useToggleUrlStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ shortUrl, active }) => {
      const res = await api.patch(`/api/urls/${shortUrl}/status`, { active })
      return res.data
    },
    onSuccess: (updatedUrl) => {
      queryClient.setQueryData(['my-urls'], (oldUrls = []) =>
        oldUrls.map((url) => (url.shortUrl === updatedUrl.shortUrl ? updatedUrl : url))
      )
      queryClient.invalidateQueries({ queryKey: ['my-urls'] })
    },
  })
}

export const useDeleteUrl = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (shortUrl) => {
      const res = await api.delete(`/api/urls/${shortUrl}`)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-urls'] })
      queryClient.invalidateQueries({ queryKey: ['url-totalClicks'] })
      queryClient.invalidateQueries({ queryKey: ['url-totalClicks-summary'] })
    },
  })
}