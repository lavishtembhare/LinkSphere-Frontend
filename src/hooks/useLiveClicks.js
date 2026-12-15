// src/hooks/useLiveClicks.js
import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { API_BASE_URL, cleanBearerToken, refreshAccessToken } from '../api/api'

const MAX_LIVE_FEED = 8

export const useLiveClicks = (token, enabled = true) => {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState('disconnected') // 'connecting' | 'connected' | 'disconnected'
  const [recentEvents, setRecentEvents] = useState([])
  const reconnectTimerRef = useRef(null)

  useEffect(() => {
    if (!enabled || !token) {
      setStatus('disconnected')
      return
    }

    let cancelled = false
    let controller = null
    let backoffMs = 1500

    const handleClickPayload = (payload) => {
      // payload: { shortUrl, clickedAt, suspicious, totalClicks }
      setRecentEvents((prev) => [
        { ...payload, id: `${payload.shortUrl}-${payload.clickedAt}-${Math.random()}` },
        ...prev.slice(0, MAX_LIVE_FEED - 1),
      ])

      // 1. Update click count on the matching link card immediately
      queryClient.setQueryData(['my-urls'], (old = []) =>
        old.map((item) =>
          item.shortUrl === payload.shortUrl
            ? { ...item, clickCount: payload.totalClicks }
            : item
        )
      )

      // 2. Increment today's bucket on the dashboard graph
      const dateKey = payload.clickedAt?.split('T')[0]
      if (dateKey) {
        queryClient.setQueriesData({ queryKey: ['url-totalClicks'] }, (old) => {
          if (!Array.isArray(old)) return old
          const exists = old.some((point) => point.date === dateKey)
          if (exists) {
            return old.map((point) =>
              point.date === dateKey
                ? { ...point, clickCount: point.clickCount + 1 }
                : point
            )
          }
          return [...old, { date: dateKey, clickCount: 1 }].sort(
            (a, b) => a.date.localeCompare(b.date)
          )
        })
      }

      // 3. Re-sync my-urls if a suspicious burst may have tripped auto-disable
      if (payload.suspicious) {
        queryClient.invalidateQueries({ queryKey: ['my-urls'] })
      }
    }

    const connect = async (currentToken) => {
      if (cancelled) return
      controller = new AbortController()
      setStatus('connecting')

      try {
        const response = await fetch(`${API_BASE_URL}/api/urls/live`, {
          method: 'GET',
          headers: {
            Accept: 'text/event-stream',
            Authorization: `Bearer ${cleanBearerToken(currentToken)}`,
          },
          signal: controller.signal,
        })

        if (response.status === 401) {
          try {
            const refreshed = await refreshAccessToken()
            if (!cancelled) {
              backoffMs = 1500
              connect(refreshed)
            }
          } catch {
            setStatus('disconnected')
          }
          return
        }

        if (!response.ok || !response.body) {
          throw new Error(`SSE stream failed with HTTP ${response.status}`)
        }

        backoffMs = 1500
        setStatus('connected')

        const reader = response.body.getReader()
        const decoder = new TextDecoder('utf-8')
        let buffer = ''

        while (!cancelled) {
          const { value, done } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const rawBlocks = buffer.split(/\r?\n\r?\n/)
          buffer = rawBlocks.pop() || ''

          for (const block of rawBlocks) {
            let eventName = 'message'
            const dataLines = []

            for (const line of block.split(/\r?\n/)) {
              if (!line || line.startsWith(':')) continue // skip heartbeat comments
              if (line.startsWith('event:')) {
                eventName = line.slice(6).trim()
              } else if (line.startsWith('data:')) {
                dataLines.push(line.slice(5).trim())
              }
            }

            if (eventName === 'click' && dataLines.length > 0) {
              try {
                handleClickPayload(JSON.parse(dataLines.join('\n')))
              } catch {
                // ignore malformed chunk
              }
            }
          }
        }
      } catch (err) {
        if (cancelled || err.name === 'AbortError') return
      }

      if (!cancelled) {
        setStatus('disconnected')
        reconnectTimerRef.current = setTimeout(() => {
          const latestToken = localStorage.getItem('token') || currentToken
          if (latestToken) connect(latestToken)
        }, backoffMs)
        backoffMs = Math.min(backoffMs * 2, 15000)
      }
    }

    connect(token)

    return () => {
      cancelled = true
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current)
      if (controller) controller.abort()
    }
  }, [token, enabled, queryClient])

  return { status, recentEvents }
}