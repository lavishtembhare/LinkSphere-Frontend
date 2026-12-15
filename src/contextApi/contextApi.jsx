// src/contextApi/contextApi.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

const ContextApi = createContext()

export const ContextProvider = ({ children }) => {
  const [token, setTokenState] = useState(() => localStorage.getItem('token') || null)
  const [refreshToken, setRefreshTokenState] = useState(() => localStorage.getItem('refreshToken') || null)

  const setAuthTokens = useCallback(({ token: newAccessToken, refreshToken: newRefreshToken }) => {
    if (newAccessToken) {
      localStorage.setItem('token', newAccessToken)
      setTokenState(newAccessToken)
    } else {
      localStorage.removeItem('token')
      setTokenState(null)
    }

    if (newRefreshToken !== undefined) {
      if (newRefreshToken) {
        localStorage.setItem('refreshToken', newRefreshToken)
        setRefreshTokenState(newRefreshToken)
      } else {
        localStorage.removeItem('refreshToken')
        setRefreshTokenState(null)
      }
    }
  }, [])

  const setToken = useCallback((newToken) => {
    setAuthTokens({ token: newToken })
  }, [setAuthTokens])

  const clearAuth = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    setTokenState(null)
    setRefreshTokenState(null)
  }, [])

  // Keep React state aligned when axios silently refreshes or clears tokens
  useEffect(() => {
    const onRefreshed = (e) => {
      if (e.detail?.token) setTokenState(e.detail.token)
    }
    const onCleared = () => {
      setTokenState(null)
      setRefreshTokenState(null)
    }
    window.addEventListener('auth:token-refreshed', onRefreshed)
    window.addEventListener('auth:cleared', onCleared)
    return () => {
      window.removeEventListener('auth:token-refreshed', onRefreshed)
      window.removeEventListener('auth:cleared', onCleared)
    }
  }, [])

  return (
    <ContextApi.Provider value={{ token, refreshToken, setToken, setAuthTokens, clearAuth }}>
      {children}
    </ContextApi.Provider>
  )
}

export const useStoreContext = () => {
  const context = useContext(ContextApi)
  if (!context) {
    throw new Error('useStoreContext must be used within a ContextProvider')
  }
  return context
}

export default ContextApi