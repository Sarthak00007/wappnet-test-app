'use client'

import { Suspense } from 'react'
import TasksList from './tasks-list'
import TaskForm from '@/components/TaskForm'
import ViewModeToggle from './view-mode-toggle'
import DashboardStats from '@/components/DashboardStats'
import TaskFilters from '@/components/TaskFilters'
import { useTasks } from '@/lib/hooks/useTasks'
import LoadingSpinner from '@/components/LoadingSpinner'

function TasksContent() {
  const { data: tasks = [], isLoading } = useTasks()

  if (isLoading) {
    return <LoadingSpinner />
  }

  return (
    <>
      {/* Dashboard Stats */}
      <DashboardStats tasks={tasks} />

      {/* Filters */}
      <TaskFilters tasks={tasks} />

      {/* Create Task Form */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Create New Task</h2>
        <TaskForm />
      </div>

      {/* Tasks View */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <h2 style={{ margin: 0 }}>Your Tasks</h2>
          <ViewModeToggle />
        </div>
        
        <Suspense fallback={<LoadingSpinner />}>
          <TasksList />
        </Suspense>
      </div>
    </>
  )
}

export default function TasksPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <TasksContent />
    </Suspense>
  )
}

