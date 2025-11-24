'use client'

import { useEffect } from 'react'
import { connectSocket, disconnectSocket } from './socket'

export function SocketProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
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

    return () => {
      disconnectSocket()
    }
  }, [])

  return <>{children}</>
}

