import { useCallback, useEffect, useMemo, useState } from 'react'
import { loginUser, logoutUser, getCurrentUser } from '../api/auth'
import { UNAUTHORIZED_EVENT } from '../api/client'
import { AuthContext } from './authContextValue'

const USER_KEY = 'user'

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    localStorage.getItem('token') ? readStoredUser() : null
  )
  // While a saved token is being verified, avoid flashing the login page.
  const [loading, setLoading] = useState(() => !!localStorage.getItem('token'))

  const clearSession = useCallback(() => {
    logoutUser()
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  // Verify the saved token on first load.
  useEffect(() => {
    if (!localStorage.getItem('token')) return

    let cancelled = false
    getCurrentUser()
      .then((profile) => {
        if (cancelled) return
        localStorage.setItem(USER_KEY, JSON.stringify(profile))
        setUser(profile)
      })
      .catch((error) => {
        // Only drop the session when the server rejects the token.
        if (!cancelled && (error.status === 401 || error.status === 403)) {
          clearSession()
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [clearSession])

  // Any 401 from the API signs the user out (expired token).
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, clearSession)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, clearSession)
  }, [clearSession])

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, logout: clearSession }),
    [user, loading, login, clearSession]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
