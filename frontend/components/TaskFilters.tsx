'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useMemo, useState, useEffect } from 'react'
import { Task } from '@/lib/types'

interface TaskFiltersProps {
  tasks: Task[]
}

export default function TaskFilters({ tasks }: TaskFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '')
  const [statusFilter, setStatusFilter] = useState<string[]>(
    searchParams.get('status')?.split(',').filter(Boolean) || []
  )
  const [completedFilter, setCompletedFilter] = useState<string | null>(
    searchParams.get('completed') || null
  )

  // Sync state with URL params when they change (e.g., browser back/forward)
  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '')
    setStatusFilter(searchParams.get('status')?.split(',').filter(Boolean) || [])
    setCompletedFilter(searchParams.get('completed') || null)
  }, [searchParams])

  // Get unique statuses from tasks
  const availableStatuses = useMemo(() => {
    const statuses = new Set(tasks.map((t) => t.status))
    return Array.from(statuses)
  }, [tasks])

  const updateURL = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString())
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === '') {
        params.delete(key)
      } else {
        params.set(key, value)
      }
    })

    router.push(`/tasks?${params.toString()}`)
  }

  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    updateURL({ search: value || null })
  }

  const handleStatusToggle = (status: string) => {
    const newStatusFilter = statusFilter.includes(status)
      ? statusFilter.filter((s) => s !== status)
      : [...statusFilter, status]
    
    setStatusFilter(newStatusFilter)
    updateURL({
      status: newStatusFilter.length > 0 ? newStatusFilter.join(',') : null,
    })
  }

  const handleCompletedChange = (value: string | null) => {
    setCompletedFilter(value)
    updateURL({ completed: value || null })
  }

  const clearFilters = () => {
    setSearchTerm('')
    setStatusFilter([])
    setCompletedFilter(null)
    router.push('/tasks')
  }

  const hasActiveFilters = searchTerm || statusFilter.length > 0 || completedFilter

  return (
    <div
      className="card"
      style={{
        marginBottom: '1.5rem',
        padding: '1.5rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
        }}
      >
        <h3 style={{ margin: 0 }}>Filters</h3>
        {hasActiveFilters && (
          <button
            className="btn btn-secondary"
            onClick={clearFilters}
            style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
          >
            Clear All
          </button>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
        }}
      >
        {/* Search */}
        <div>
          <label
            style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: '500',
            }}
          >
            Search
          </label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search tasks..."
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '0.9rem',
            }}
          />
        </div>

        {/* Status Filter */}
        <div>
          <label
            style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: '500',
            }}
          >
            Status
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {availableStatuses.map((status) => (
              <button
                key={status}
                onClick={() => handleStatusToggle(status)}
                className={
                  statusFilter.includes(status) ? 'btn btn-primary' : 'btn btn-secondary'
                }
                style={{
                  fontSize: '0.8rem',
                  padding: '0.4rem 0.8rem',
                  textTransform: 'capitalize',
                }}
              >
                {status.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Completed Filter */}
        <div>
          <label
            style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: '500',
            }}
          >
            Completion
          </label>
          <select
            value={completedFilter || ''}
            onChange={(e) => handleCompletedChange(e.target.value || null)}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '0.9rem',
            }}
          >
            <option value="">All</option>
            <option value="true">Completed</option>
            <option value="false">Not Completed</option>
          </select>
        </div>
      </div>
    </div>
  )
}

