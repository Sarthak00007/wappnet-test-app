'use client'

import React, { createContext, useContext, useEffect } from 'react'
import { User } from '@/lib/types'
import { connectSocket, disconnectSocket } from '@/lib/socket'
import { useUser, useRefreshUser } from '@/lib/hooks/useUser'

interface AuthContextType {
  user: User | null
  loading: boolean
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading: loading, refetch } = useUser()
  const refreshUserQuery = useRefreshUser()

  const refreshUser = async () => {
    await refetch()
  }

  useEffect(() => {
    // Connect socket if user exists
    if (user) {
      // Get token from API route since httpOnly cookies can't be read client-side
      const connectSocketWithToken = async () => {
        try {
          const response = await fetch('/api/auth/token', {
            credentials: 'include',
          })

          if (response.ok) {
            const data = await response.json()
            if (data.token) {
              connectSocket(data.token)
            }
          }
        } catch (error) {
          console.error('Failed to get token for socket:', error)
        }
      }

      connectSocketWithToken()
    } else if (!loading) {
      disconnectSocket()
    }
  }, [user, loading])

  return (
    <AuthContext.Provider value={{ user: user || null, loading, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
