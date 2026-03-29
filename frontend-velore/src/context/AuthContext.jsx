import { createContext, useEffect, useState } from 'react'
import { ApiError, fetchCurrentUser, loginUser, registerUser } from '../services/api'

export const AuthContext = createContext(null)

const TOKEN_STORAGE_KEY = 'veloraflix_token'
const USER_STORAGE_KEY = 'veloraflix_user'
const ADMIN_ACCESS_STORAGE_KEY = 'veloraflix_admin_access'
const MIN_LOADER_MS = 1200

function isBackendUnavailable(error) {
  return error instanceof ApiError && error.isNetworkError
}

function readStoredUser() {
  const raw = localStorage.getItem(USER_STORAGE_KEY)
  if (!raw) {
    return null
  }
  try {
    return JSON.parse(raw)
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY)
    return null
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function ensureMinimumDuration(startedAt) {
  const elapsed = Date.now() - startedAt
  const remaining = MIN_LOADER_MS - elapsed
  if (remaining > 0) {
    await wait(remaining)
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY))
  const [user, setUser] = useState(() => readStoredUser())
  const [adminAccessEnabled, setAdminAccessEnabled] = useState(() => localStorage.getItem(ADMIN_ACCESS_STORAGE_KEY) === 'true')
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)))
  const [backendUnavailable, setBackendUnavailable] = useState(false)
  const [authError, setAuthError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    if (!token) {
      setLoading(false)
      setUser(null)
      setAdminAccessEnabled(false)
      localStorage.removeItem(ADMIN_ACCESS_STORAGE_KEY)
      return
    }

    let active = true
    let retryTimer

    async function restoreSession() {
      const startedAt = Date.now()
      setLoading(true)
      try {
        const currentUser = await fetchCurrentUser(token)
        if (!active) return
        await ensureMinimumDuration(startedAt)
        if (!active) return
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser))
        setBackendUnavailable(false)
        setAuthError('')
        setUser(currentUser)
      } catch (error) {
        await ensureMinimumDuration(startedAt)
        if (!active) return

        if (isBackendUnavailable(error)) {
          setBackendUnavailable(true)
          setAuthError('Backend temporarily unreachable. Reconnecting to the API...')
          retryTimer = setTimeout(() => setRetryCount((current) => current + 1), 2500)
        } else {
          localStorage.removeItem(TOKEN_STORAGE_KEY)
          localStorage.removeItem(USER_STORAGE_KEY)
          localStorage.removeItem(ADMIN_ACCESS_STORAGE_KEY)
          setToken(null)
          setUser(null)
          setAdminAccessEnabled(false)
          setBackendUnavailable(false)
          setAuthError('')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    restoreSession()

    return () => {
      active = false
      if (retryTimer) {
        clearTimeout(retryTimer)
      }
    }
  }, [token, retryCount])

  const persist = (payload, options = {}) => {
    const nextAdminAccess = Boolean(options.adminOnly && payload.user?.is_admin)
    localStorage.setItem(TOKEN_STORAGE_KEY, payload.access_token)
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(payload.user))
    localStorage.setItem(ADMIN_ACCESS_STORAGE_KEY, String(nextAdminAccess))
    setBackendUnavailable(false)
    setAuthError('')
    setToken(payload.access_token)
    setUser(payload.user)
    setAdminAccessEnabled(nextAdminAccess)
    return payload.user
  }

  const login = async (payload, options = {}) => {
    const startedAt = Date.now()
    try {
      const response = await loginUser({
        ...payload,
        admin_access_requested: Boolean(options.adminOnly),
      })
      await ensureMinimumDuration(startedAt)
      const authenticatedUser = persist(response, options)
      if (options.adminOnly && !authenticatedUser?.is_admin) {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        localStorage.removeItem(USER_STORAGE_KEY)
        localStorage.removeItem(ADMIN_ACCESS_STORAGE_KEY)
        setToken(null)
        setUser(null)
        setAdminAccessEnabled(false)
        throw new Error('This account does not have admin access.')
      }
      return authenticatedUser
    } catch (error) {
      await ensureMinimumDuration(startedAt)
      if (isBackendUnavailable(error)) {
        setBackendUnavailable(true)
        setAuthError('Backend not connected. Login requires the API server.')
        throw new Error('Backend not connected. Start the backend server and try again.')
      }
      setBackendUnavailable(false)
      setAuthError('')
      throw error
    }
  }

  const signup = async (payload) => {
    const startedAt = Date.now()
    try {
      await registerUser(payload)
      const response = await loginUser(payload)
      await ensureMinimumDuration(startedAt)
      persist(response, { adminOnly: false })
    } catch (error) {
      await ensureMinimumDuration(startedAt)
      if (isBackendUnavailable(error)) {
        setBackendUnavailable(true)
        setAuthError('Backend not connected. Signup requires the API server.')
        throw new Error('Backend not connected. Start the backend server and try again.')
      }
      setBackendUnavailable(false)
      setAuthError('')
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
    localStorage.removeItem(ADMIN_ACCESS_STORAGE_KEY)
    setAuthError('')
    setToken(null)
    setUser(null)
    setAdminAccessEnabled(false)
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        backendUnavailable,
        authError,
        isAuthenticated: Boolean(token && user),
        isAdmin: Boolean(token && user?.is_admin),
        adminAccessEnabled,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
