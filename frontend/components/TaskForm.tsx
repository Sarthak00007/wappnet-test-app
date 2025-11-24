'use client'

import { useState } from 'react'
import { useCreateTask } from '@/lib/hooks/useTasks'

export default function TaskForm() {
  const [error, setError] = useState('')
  const createTaskMutation = useCreateTask()

  async function handleSubmit(formData: FormData) {
    setError('')
    const title = formData.get('title') as string
    const description = formData.get('description') as string | null

    if (!title) {
      setError('Title is required')
      return
    }

    try {
      await createTaskMutation.mutateAsync({ title, description: description || undefined })
      // Reset form
      const form = document.getElementById('task-form') as HTMLFormElement
      form?.reset()
    } catch (err: any) {
      setError(err.message || 'Failed to create task')
    }
  }

  return (
    <form id="task-form" action={handleSubmit}>
      {error && (
        <div style={{ color: '#c33', marginBottom: '1rem' }}>{error}</div>
      )}
      
      <div className="form-group">
        <label htmlFor="task-title">Title *</label>
        <input
          id="task-title"
          name="title"
          type="text"
          required
          disabled={createTaskMutation.isPending}
          placeholder="Enter task title"
        />
      </div>

      <div className="form-group">
        <label htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          name="description"
          disabled={createTaskMutation.isPending}
          placeholder="Enter task description (optional)"
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={createTaskMutation.isPending}
      >
        {createTaskMutation.isPending ? 'Creating...' : 'Create Task'}
      </button>
    </form>
  )
}
