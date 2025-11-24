'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { userKeys } from './useUser'
import { disconnectSocket } from '../socket'

interface LoginCredentials {
  email: string
  password: string
}

interface RegisterCredentials {
  email: string
  password: string
  name: string
}

// Login mutation
export function useLogin() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ email, password }: LoginCredentials) => {
      // Use Next.js API route which sets httpOnly cookies
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Login failed')
      }

      return response.json()
    },
    onSuccess: async () => {
      // Refetch user profile to get fresh data after login
      await queryClient.refetchQueries({ queryKey: userKeys.profile() })
      // Redirect to tasks page
      router.push('/tasks')
      router.refresh()
    },
  })
}

// Register mutation
export function useRegister() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ email, password, name }: RegisterCredentials) => {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password, name }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Registration failed')
      }

      return response.json()
    },
    onSuccess: async () => {
      // Refetch user profile to get fresh data after registration
      await queryClient.refetchQueries({ queryKey: userKeys.profile() })
      // Redirect to tasks page
      router.push('/tasks')
      router.refresh()
    },
  })
}

// Logout mutation
export function useLogout() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Logout failed')
      }
    },
    onSuccess: () => {
      // Disconnect socket
      disconnectSocket()
      // Clear all queries
      queryClient.clear()
      // Redirect to login
      router.push('/login')
    },
  })
}

