import React, { createContext, useContext, useEffect, useState } from 'react'
import { getRoleFromToken, getRoleFromUser } from '../utils/auth'

type User = Record<string, unknown> | null

type AuthPayload = {
  token: string
  user?: Record<string, unknown>
}

type AuthContextType = {
  user: User
  token: string | null
  role: string | null
  login: (payload: AuthPayload) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null)
  const [token, setToken] = useState<string | null>(null)
  const [role, setRole] = useState<string | null>(null)

  useEffect(() => {
    const t = localStorage.getItem('auth_token')
    const u = localStorage.getItem('auth_user')
    if (t) setToken(t)
    if (u) setUser(JSON.parse(u))
  }, [])

  useEffect(() => {
    const r = getRoleFromUser(user) || getRoleFromToken(token)
    setRole(r)
  }, [user, token])

  const login = (payload: AuthPayload) => {
    const u = (payload.user as User) ?? null
    const t = payload.token

    setToken(t)
    setUser(u)
    localStorage.setItem('auth_token', t)
    localStorage.setItem('auth_user', JSON.stringify(u ?? {}))

    // KLJUČNO: odmah izračunaj rolu i stavi je u state
    const r = getRoleFromUser(u) || getRoleFromToken(t)
    setRole(r)
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    setRole(null)
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
