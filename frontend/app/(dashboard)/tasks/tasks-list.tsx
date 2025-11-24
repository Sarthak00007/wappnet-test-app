'use client'

import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { Task } from '@/lib/types'
import TaskList from '@/components/TaskList'
import KanbanBoard from '@/components/KanbanBoard'
import CalendarView from '@/components/CalendarView'
import TimelineView from '@/components/TimelineView'
import { useTasks, taskKeys } from '@/lib/hooks/useTasks'
import { filterTasks, parseFiltersFromURL } from '@/lib/utils/filterTasks'
import {
  getSocket,
  onTaskEvent,
  offTaskEvent,
} from '@/lib/socket'
import { ViewMode } from './view-mode-toggle'

export default function TasksList() {
  const { data: tasks = [], isLoading } = useTasks()
  const queryClient = useQueryClient()
  const searchParams = useSearchParams()
  const viewMode = (searchParams.get('view') || 'list') as ViewMode

  // Parse filters from URL
  const filters = useMemo(() => parseFiltersFromURL(searchParams), [searchParams])

  // Filter tasks based on URL params
  const filteredTasks = useMemo(() => {
    return filterTasks(tasks, filters)
  }, [tasks, filters])

  useEffect(() => {
    // Set up WebSocket listeners for real-time updates
    const handleTaskCreated = (task: Task & { version?: number }) => {
      console.log('Socket: task:created', task)
      // Update React Query cache (setQueryData doesn't trigger refetch)
      queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) => {
        return old ? [task, ...old] : [task]
      })
    }

    const handleTaskUpdated = (updatedTask: Task & { version?: number }) => {
      console.log('Socket: task:updated', updatedTask)
      // Update React Query cache (setQueryData doesn't trigger refetch)
      queryClient.setQueryData(taskKeys.detail(updatedTask.id), updatedTask)
      queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) => {
        if (!old) return old
        return old.map((t) => (t.id === updatedTask.id ? updatedTask : t))
      })
    }

    const handleTaskDeleted = (data: { id: string }) => {
      console.log('Socket: task:deleted', data)
      // Update React Query cache (setQueryData doesn't trigger refetch)
      queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) => {
        return old ? old.filter((t) => t.id !== data.id) : old
      })
      queryClient.removeQueries({ queryKey: taskKeys.detail(data.id) })
    }

    // Set up listeners (onTaskEvent checks if socket exists)
    onTaskEvent('task:created', handleTaskCreated)
    onTaskEvent('task:updated', handleTaskUpdated)
    onTaskEvent('task:deleted', handleTaskDeleted)

    return () => {
      offTaskEvent('task:created', handleTaskCreated)
      offTaskEvent('task:updated', handleTaskUpdated)
      offTaskEvent('task:deleted', handleTaskDeleted)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Empty dependency array - only run once on mount

  if (isLoading) {
    return <div style={{ color: '#666' }}>Loading tasks...</div>
  }

  // Render based on view mode
  switch (viewMode) {
    case 'kanban':
      return <KanbanBoard tasks={filteredTasks} />
    case 'calendar':
      return <CalendarView tasks={filteredTasks} />
    case 'timeline':
      return <TimelineView tasks={filteredTasks} />
    case 'list':
    default:
      return <TaskList tasks={filteredTasks} />
  }
}

