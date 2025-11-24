import { Task } from '../types'

export interface TaskFilters {
  search?: string
  status?: string[]
  completed?: boolean | null
}

export function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  return tasks.filter((task) => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      const matchesSearch =
        task.title.toLowerCase().includes(searchLower) ||
        (task.description && task.description.toLowerCase().includes(searchLower))
      if (!matchesSearch) return false
    }

    // Status filter
    if (filters.status && filters.status.length > 0) {
      if (!filters.status.includes(task.status)) return false
    }

    // Completed filter
    if (filters.completed !== undefined && filters.completed !== null) {
      if (task.completed !== filters.completed) return false
    }

    return true
  })
}

export function parseFiltersFromURL(searchParams: URLSearchParams): TaskFilters {
  const filters: TaskFilters = {}

  const search = searchParams.get('search')
  if (search) filters.search = search

  const status = searchParams.get('status')
  if (status) filters.status = status.split(',')

  const completed = searchParams.get('completed')
  if (completed !== null) {
    filters.completed = completed === 'true'
  }

  return filters
}

