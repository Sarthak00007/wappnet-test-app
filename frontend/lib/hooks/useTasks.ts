'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { tasksApi } from '../api'
import { Task } from '../types'

// Query keys
export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (filters?: string) => [...taskKeys.lists(), { filters }] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
}

// Get all tasks
export function useTasks() {
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)
  
  // Check if we're on a public route
  const isPublicRoute = pathname === '/login' || pathname === '/register'
  
  // Track if component is mounted (to avoid SSR issues)
  useEffect(() => {
    setMounted(true)
  }, [])

  return useQuery({
    queryKey: taskKeys.lists(),
    queryFn: () => tasksApi.getAll(),
    enabled: mounted && !isPublicRoute, // Only fetch if mounted and not on public route
    staleTime: 5 * 60 * 1000, // 5 minutes - data is fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes - keep in cache for 10 minutes
    refetchOnMount: false, // Don't refetch if data exists
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnReconnect: false, // Don't refetch on reconnect
    retry: (failureCount, error: any) => {
      // Don't retry on 429 (Too Many Requests) or 401 (Unauthorized) errors
      if (error?.response?.status === 429 || error?.response?.status === 401) {
        return false;
      }
      // Retry up to 1 time for other errors
      return failureCount < 1;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  })
}

// Get single task
export function useTask(id: string) {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: () => tasksApi.getOne(id),
    enabled: !!id,
  })
}

// Create task mutation
export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ title, description }: { title: string; description?: string }) =>
      tasksApi.create(title, description),
    onSuccess: (newTask) => {
      // Optimistically add to cache (don't invalidate to prevent refetch loop)
      queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) => {
        return old ? [newTask, ...old] : [newTask]
      })
    },
  })
}

// Update task mutation
export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: { title?: string; description?: string; completed?: boolean; status?: string }
    }) => tasksApi.update(id, data),
    onSuccess: (updatedTask) => {
      // Update the specific task in cache
      queryClient.setQueryData(taskKeys.detail(updatedTask.id), updatedTask)
      // Update the task in the list cache (don't invalidate to prevent refetch loop)
      queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) => {
        return old
          ? old.map((task) => (task.id === updatedTask.id ? updatedTask : task))
          : old
      })
    },
  })
}

// Delete task mutation
export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),
    onSuccess: (_, deletedId) => {
      // Remove from list cache (don't invalidate to prevent refetch loop)
      queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) => {
        return old ? old.filter((task) => task.id !== deletedId) : old
      })
      // Remove from detail cache
      queryClient.removeQueries({ queryKey: taskKeys.detail(deletedId) })
    },
  })
}

