import React, { createContext, useState, useEffect } from 'react'
import API from '../services/api'
import authService from '../services/auth'

export const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  useEffect(() => {
    if (token) {
      API.defaults.headers.common['Authorization'] = `Bearer ${token}`
      authService.me().then(res => setUser(res.data)).catch(() => { setUser(null) })
    } else {
      delete API.defaults.headers.common['Authorization']
      setUser(null)
    }
  }, [token])

  const login = async (email, password) => {
    const res = await authService.login(email, password)
    const t = res.data.token
    localStorage.setItem('token', t)
    setToken(t)
    return t
  }

  const register = async (name, email, password) => {
    return authService.register(name, email, password)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
