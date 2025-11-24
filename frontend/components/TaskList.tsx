'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Task } from '@/lib/types'
import TaskItem from './TaskItem'
import { useUpdateTask, useDeleteTask, useTasks } from '@/lib/hooks/useTasks'
import DeleteConfirmationModal from './DeleteConfirmationModal'

interface TaskListProps {
  tasks?: Task[]
}

export default function TaskList({ tasks: initialTasks }: TaskListProps) {
  const { data: tasks = initialTasks || [] } = useTasks()
  const updateTaskMutation = useUpdateTask()
  const deleteTaskMutation = useDeleteTask()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null)

  async function handleUpdate(id: string, data: {
    title?: string
    description?: string
    completed?: boolean
    status?: string
  }) {
    try {
      await updateTaskMutation.mutateAsync({ id, data })
    } catch (error) {
      console.error('Failed to update task:', error)
    }
  }

  const handleDeleteClick = (id: string) => {
    setDeleteTaskId(id)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTaskId) return
    
    try {
      await deleteTaskMutation.mutateAsync(deleteTaskId)
      setDeleteTaskId(null)
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }

  if (tasks.length === 0) {
    return <div style={{ color: '#666' }}>No tasks yet. Create one above!</div>
  }

  return (
    <div>
      {tasks.map((task) => (
        <div key={task.id} style={{ marginBottom: '1rem' }}>
          <TaskItem
            task={task}
            isEditing={editingId === task.id}
            onEditStart={() => setEditingId(task.id)}
            onEditCancel={() => setEditingId(null)}
            onUpdate={async (data) => {
              await handleUpdate(task.id, data)
              setEditingId(null)
            }}
            onDelete={() => handleDeleteClick(task.id)}
            onToggleComplete={() =>
              handleUpdate(task.id, { completed: !task.completed })
            }
          />
          <Link 
            href={`/tasks/${task.id}`}
            style={{ 
              display: 'inline-block', 
              marginTop: '0.5rem', 
              color: '#0066cc',
              fontSize: '0.9rem'
            }}
          >
            View Details →
          </Link>
        </div>
      ))}
      
      <DeleteConfirmationModal
        isOpen={!!deleteTaskId}
        onClose={() => setDeleteTaskId(null)}
        onConfirm={handleDeleteConfirm}
        taskTitle={deleteTaskId ? tasks.find((t) => t.id === deleteTaskId)?.title : undefined}
      />
    </div>
  )
}
