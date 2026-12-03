import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { User } from '../types/auth'
import api, { getToken, setToken } from '../services/api'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isDemoMode: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
  enterDemoMode: () => void
  exitDemoMode: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('echorevive-user')
    return savedUser ? JSON.parse(savedUser) : null
  })
  
  const [isDemoMode, setIsDemoMode] = useState(() => {
    return localStorage.getItem('echorevive-demo-mode') === 'true'
  })

  const toUser = (u: any): User => ({
    id: u.id,
    email: u.email,
    name: u.name,
    createdAt: u.created_at || u.createdAt || new Date().toISOString(),
    phoneNumber: u.phone_number,
    timezone: u.timezone,
    avatar: u.avatar_url,
  })

  const login = async (email: string, password: string) => {
    await api.login(email, password)
    const me = await api.me()
    const loggedIn: User = toUser(me)
    setUser(loggedIn)
    setIsDemoMode(false)
    localStorage.setItem('echorevive-user', JSON.stringify(loggedIn))
    localStorage.setItem('echorevive-demo-mode', 'false')
  }

  const register = async (email: string, password: string, name: string) => {
    await api.register(email, password, name)
    await api.login(email, password)
    const me = await api.me()
    const newUser: User = toUser(me)
    setUser(newUser)
    setIsDemoMode(false)
    localStorage.setItem('echorevive-user', JSON.stringify(newUser))
    localStorage.setItem('echorevive-demo-mode', 'false')
  }

  const logout = () => {
    setUser(null)
    setIsDemoMode(false)
    api.logout()
    localStorage.removeItem('echorevive-user')
    localStorage.removeItem('echorevive-demo-mode')
    localStorage.removeItem('echorevive-auth-token')
  }

  const enterDemoMode = async () => {
    await api.demoLogin()
    const me = await api.me()
    const demoUser: User = toUser(me)
    setUser(demoUser)
    setIsDemoMode(true)
    localStorage.setItem('echorevive-user', JSON.stringify(demoUser))
    localStorage.setItem('echorevive-demo-mode', 'true')
  }

  // On mount: if we have a token, try to restore the session
  useEffect(() => {
    if (getToken() && !user) {
      api.me()
        .then(me => {
          setUser(toUser(me))
          localStorage.setItem('echorevive-user', JSON.stringify(toUser(me)))
        })
        .catch(() => {
          setToken(null)
          localStorage.removeItem('echorevive-user')
        })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const exitDemoMode = () => {
    logout()
  }

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isDemoMode,
    login,
    register,
    logout,
    enterDemoMode,
    exitDemoMode,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}