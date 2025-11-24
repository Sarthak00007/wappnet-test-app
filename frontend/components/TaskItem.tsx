'use client'

import { useState } from 'react'
import { Task } from '@/lib/types'

interface TaskItemProps {
  task: Task
  isEditing: boolean
  onEditStart: () => void
  onEditCancel: () => void
  onUpdate: (data: {
    title?: string
    description?: string
    completed?: boolean
    status?: string
  }) => Promise<void>
  onDelete: () => void
  onToggleComplete: () => void
}

export default function TaskItem({
  task,
  isEditing,
  onEditStart,
  onEditCancel,
  onUpdate,
  onDelete,
  onToggleComplete,
}: TaskItemProps) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    if (!title.trim()) return

    setLoading(true)
    try {
      await onUpdate({
        title: title.trim(),
        description: description.trim() || undefined,
      })
    } catch (err) {
      // Error handling is done in parent
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setTitle(task.title)
    setDescription(task.description || '')
    onEditCancel()
  }

  if (isEditing) {
    return (
      <div className="task-item">
        <div style={{ flex: 1 }}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={loading}
            style={{ width: '100%', marginBottom: '0.5rem', padding: '0.5rem' }}
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={loading}
            style={{
              width: '100%',
              minHeight: '60px',
              padding: '0.5rem',
              resize: 'vertical',
            }}
            placeholder="Description (optional)"
          />
        </div>
        <div className="task-actions">
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={loading || !title.trim()}
          >
            Save
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="task-item">
      <div className="task-content" style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input
            type="checkbox"
            checked={task.completed}
            onChange={onToggleComplete}
            style={{ cursor: 'pointer' }}
          />
          <h3
            className="task-title"
            style={{
              textDecoration: task.completed ? 'line-through' : 'none',
              color: task.completed ? '#999' : 'inherit',
            }}
          >
            {task.title}
          </h3>
        </div>
        {task.description && (
          <p
            className="task-description"
            style={{
              textDecoration: task.completed ? 'line-through' : 'none',
            }}
          >
            {task.description}
          </p>
        )}
        <small style={{ color: '#999' }}>
          {new Date(task.createdAt).toLocaleDateString()}
        </small>
      </div>
      <div className="task-actions">
        <button className="btn btn-secondary" onClick={onEditStart}>
          Edit
        </button>
        <button className="btn btn-danger" onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  )
}

