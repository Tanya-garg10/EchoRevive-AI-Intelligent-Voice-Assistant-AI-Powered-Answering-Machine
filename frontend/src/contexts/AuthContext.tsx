import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { User } from '../types/auth'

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

  const login = async (email: string, password: string) => {
    // TODO: Implement actual API call
    console.log('Login attempt:', email)
    
    // Mock user for now
    const mockUser: User = {
      id: 'user-123',
      email,
      name: email.split('@')[0],
      createdAt: new Date().toISOString(),
    }
    
    setUser(mockUser)
    setIsDemoMode(false)
    localStorage.setItem('echorevive-user', JSON.stringify(mockUser))
    localStorage.setItem('echorevive-demo-mode', 'false')
  }

  const register = async (email: string, password: string, name: string) => {
    // TODO: Implement actual API call
    console.log('Register attempt:', email, name)
    
    const mockUser: User = {
      id: 'user-' + Date.now(),
      email,
      name,
      createdAt: new Date().toISOString(),
    }
    
    setUser(mockUser)
    setIsDemoMode(false)
    localStorage.setItem('echorevive-user', JSON.stringify(mockUser))
    localStorage.setItem('echorevive-demo-mode', 'false')
  }

  const logout = () => {
    setUser(null)
    setIsDemoMode(false)
    localStorage.removeItem('echorevive-user')
    localStorage.removeItem('echorevive-demo-mode')
    localStorage.removeItem('echorevive-auth-token')
  }

  const enterDemoMode = () => {
    const demoUser: User = {
      id: 'demo-user',
      email: 'demo@echorevive.ai',
      name: 'Demo User',
      createdAt: new Date().toISOString(),
    }
    
    setUser(demoUser)
    setIsDemoMode(true)
    localStorage.setItem('echorevive-user', JSON.stringify(demoUser))
    localStorage.setItem('echorevive-demo-mode', 'true')
  }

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