'use client'

import { useRouter } from 'next/navigation'
import { Task } from '@/lib/types'
import { useUpdateTask, useDeleteTask } from '@/lib/hooks/useTasks'
import { useState } from 'react'
import DeleteConfirmationModal from './DeleteConfirmationModal'

export default function TaskModal({ task }: { task: Task }) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const updateTaskMutation = useUpdateTask()
  const deleteTaskMutation = useDeleteTask()

  const handleDeleteClick = () => {
    setShowDeleteModal(true)
  }

  async function handleDeleteConfirm() {
    setError('')
    
    try {
      await deleteTaskMutation.mutateAsync(task.id)
      router.back()
    } catch (err: any) {
      setError(err.message || 'Failed to delete task')
      setShowDeleteModal(false)
    }
  }

  async function handleUpdate(formData: FormData) {
    setError('')
    
    const title = formData.get('title') as string
    const description = formData.get('description') as string | null
    const completed = formData.get('completed') === 'true'
    const status = formData.get('status') as string | null

    const updates: any = {}
    if (title !== null) updates.title = title
    if (description !== null) updates.description = description
    if (formData.has('completed')) updates.completed = completed
    if (status) updates.status = status
    
    try {
      await updateTaskMutation.mutateAsync({ id: task.id, data: updates })
    } catch (err: any) {
      setError(err.message || 'Failed to update task')
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
      }}
      onClick={() => router.back()}
    >
      <div
        className="card"
        style={{
          maxWidth: '600px',
          width: '90%',
          maxHeight: '90vh',
          overflow: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h2>Task Details</h2>
          <button
            onClick={() => router.back()}
            style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
          >
            ×
          </button>
        </div>

        {error && (
          <div style={{ color: '#c33', marginBottom: '1rem' }}>{error}</div>
        )}

        <form action={handleUpdate}>
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="title" style={{ display: 'block', marginBottom: '0.5rem' }}>
              Title
            </label>
            <input
              type="text"
              id="title"
              name="title"
              defaultValue={task.title}
              required
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="description" style={{ display: 'block', marginBottom: '0.5rem' }}>
              Description
            </label>
            <textarea
              id="description"
              name="description"
              defaultValue={task.description || ''}
              rows={4}
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="status" style={{ display: 'block', marginBottom: '0.5rem' }}>
              Status
            </label>
            <select
              id="status"
              name="status"
              defaultValue={task.status}
              style={{ width: '100%', padding: '0.5rem' }}
            >
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                name="completed"
                value="true"
                defaultChecked={task.completed}
              />
              Completed
            </label>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="submit"
              disabled={updateTaskMutation.isPending}
              className="btn btn-primary"
            >
              {updateTaskMutation.isPending ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={handleDeleteClick}
              disabled={deleteTaskMutation.isPending}
              className="btn btn-secondary"
              style={{ backgroundColor: '#c33', color: 'white' }}
            >
              Delete
            </button>
          </div>
        </form>
      </div>
      
      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
        taskTitle={task.title}
      />
    </div>
  )
}

