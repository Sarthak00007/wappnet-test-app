'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  useDroppable,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Task } from '@/lib/types'
import { useUpdateTask, useDeleteTask, useTasks } from '@/lib/hooks/useTasks'
import DeleteConfirmationModal from './DeleteConfirmationModal'

interface KanbanBoardProps {
  tasks?: Task[]
}

type TaskStatus = 'todo' | 'in-progress' | 'done'

const columns: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'todo', title: 'To Do', color: '#e3e3e3' },
  { id: 'in-progress', title: 'In Progress', color: '#fff3cd' },
  { id: 'done', title: 'Done', color: '#d4edda' },
]

export default function KanbanBoard({ tasks: initialTasks }: KanbanBoardProps) {
  const { data: tasks = initialTasks || [] } = useTasks()
  const updateTaskMutation = useUpdateTask()
  const deleteTaskMutation = useDeleteTask()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px of movement before activating drag
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter((task) => (task.status || 'todo') === status)
  }

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const taskId = active.id as string
    const task = tasks.find((t) => t.id === taskId)
    if (!task) return

    // Check if dropped on a column or another task
    let newStatus: TaskStatus | null = null

    // If dropped on a column (droppable area)
    if (columns.some((col) => col.id === over.id)) {
      newStatus = over.id as TaskStatus
    } 
    // If dropped on another task, get that task's status
    else {
      const targetTask = tasks.find((t) => t.id === over.id)
      if (targetTask) {
        newStatus = targetTask.status as TaskStatus
      }
    }

    // Don't update if dropped in the same column or no valid status found
    if (!newStatus || task.status === newStatus) return

    // Update task status
    try {
      await updateTaskMutation.mutateAsync({ id: taskId, data: { status: newStatus } })
    } catch (error) {
      console.error('Failed to update task:', error)
    }
  }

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

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    await handleUpdate(taskId, { status: newStatus })
  }

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null
  const taskToDelete = deleteTaskId ? tasks.find((t) => t.id === deleteTaskId) : null

  return (
    <>
      <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1rem',
          minHeight: '500px',
        }}
      >
        {columns.map((column) => {
          const columnTasks = getTasksByStatus(column.id)
          const taskIds = columnTasks.map((t) => t.id)

          return (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={columnTasks}
              taskIds={taskIds}
              editingId={editingId}
              onEditStart={(id) => setEditingId(id)}
              onEditCancel={() => setEditingId(null)}
              onUpdate={handleUpdate}
              onDelete={handleDeleteClick}
              onStatusChange={handleStatusChange}
            />
          )
        })}
      </div>
      <DragOverlay>
        {activeTask ? (
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '6px',
              padding: '0.75rem',
              boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
              opacity: 0.9,
              transform: 'rotate(5deg)',
            }}
          >
            <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '500' }}>
              {activeTask.title}
            </h4>
          </div>
        ) : null}
      </DragOverlay>
      </DndContext>
      
      <DeleteConfirmationModal
        isOpen={!!deleteTaskId}
        onClose={() => setDeleteTaskId(null)}
        onConfirm={handleDeleteConfirm}
        taskTitle={taskToDelete?.title}
      />
    </>
  )
}

interface KanbanColumnProps {
  column: { id: TaskStatus; title: string; color: string }
  tasks: Task[]
  taskIds: string[]
  editingId: string | null
  onEditStart: (id: string) => void
  onEditCancel: () => void
  onUpdate: (id: string, data: {
    title?: string
    description?: string
    completed?: boolean
    status?: string
  }) => Promise<void>
  onDelete: (id: string) => void
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void
}

function KanbanColumn({
  column,
  tasks,
  taskIds,
  editingId,
  onEditStart,
  onEditCancel,
  onUpdate,
  onDelete,
  onStatusChange,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  })

  return (
    <div
      ref={setNodeRef}
      style={{
        backgroundColor: column.color,
        borderRadius: '8px',
        padding: '1rem',
        minHeight: '400px',
        border: isOver ? '3px dashed #007bff' : '3px solid transparent',
        transition: 'border 0.2s',
      }}
    >
      <h3
        style={{
          marginBottom: '1rem',
          paddingBottom: '0.5rem',
          borderBottom: '2px solid rgba(0,0,0,0.1)',
          fontWeight: '600',
        }}
      >
        {column.title} ({tasks.length})
      </h3>
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {tasks.map((task) => (
            <KanbanCard
              key={task.id}
              task={task}
              isEditing={editingId === task.id}
              onEditStart={() => onEditStart(task.id)}
              onEditCancel={onEditCancel}
              onUpdate={async (data) => {
                await onUpdate(task.id, data)
                onEditCancel()
              }}
              onDelete={() => onDelete(task.id)}
              onStatusChange={(newStatus) => onStatusChange(task.id, newStatus)}
            />
          ))}
          {tasks.length === 0 && (
            <div
              style={{
                padding: '2rem',
                textAlign: 'center',
                color: '#999',
                fontSize: '0.9rem',
              }}
            >
              No tasks
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  )
}

interface KanbanCardProps {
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
  onStatusChange: (status: TaskStatus) => void
}

function KanbanCard({
  task,
  isEditing,
  onEditStart,
  onEditCancel,
  onUpdate,
  onDelete,
  onStatusChange,
}: KanbanCardProps) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [loading, setLoading] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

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
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '6px',
          padding: '0.75rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        }}
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading}
          style={{
            width: '100%',
            marginBottom: '0.5rem',
            padding: '0.5rem',
            border: '1px solid #ddd',
            borderRadius: '4px',
          }}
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
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '0.9rem',
          }}
          placeholder="Description (optional)"
        />
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={loading || !title.trim()}
            style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
          >
            Save
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleCancel}
            disabled={loading}
            style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        backgroundColor: 'white',
        borderRadius: '6px',
        padding: '0.75rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        cursor: isDragging ? 'grabbing' : 'grab',
      }}
      {...attributes}
    >
      <div {...listeners} style={{ cursor: 'grab' }}>
        <h4
          style={{
            margin: '0 0 0.5rem 0',
            fontSize: '1rem',
            fontWeight: '500',
          }}
        >
          {task.title}
        </h4>
        {task.description && (
          <p
            style={{
              margin: '0 0 0.5rem 0',
              fontSize: '0.85rem',
              color: '#666',
              lineHeight: '1.4',
            }}
          >
            {task.description}
          </p>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '0.75rem',
          paddingTop: '0.5rem',
          borderTop: '1px solid #eee',
        }}
      >
        <select
          value={task.status || 'todo'}
          onChange={(e) => onStatusChange(e.target.value as TaskStatus)}
          style={{
            padding: '0.25rem 0.5rem',
            fontSize: '0.8rem',
            border: '1px solid #ddd',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <div style={{ display: 'flex', gap: '0.25rem' }}>
          <Link
            href={`/tasks/${task.id}`}
            className="btn btn-secondary"
            style={{
              fontSize: '0.75rem',
              padding: '0.25rem 0.5rem',
              textDecoration: 'none',
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            View
          </Link>
          <button
            className="btn btn-secondary"
            onClick={onEditStart}
            style={{
              fontSize: '0.75rem',
              padding: '0.25rem 0.5rem',
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            Edit
          </button>
          <button
            className="btn btn-danger"
            onClick={onDelete}
            style={{
              fontSize: '0.75rem',
              padding: '0.25rem 0.5rem',
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
