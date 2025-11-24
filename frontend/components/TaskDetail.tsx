'use client'

import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import {
  Task,
  TaskComment,
  TaskActivity,
  TaskAttachment,
  User,
} from '@/lib/types'
import RichTextEditor from './RichTextEditor'
import CommentThread from './CommentThread'
import ActivityTimeline from './ActivityTimeline'
import FileAttachments from './FileAttachments'
import { useUser } from '@/lib/hooks/useUser'
import {
  startViewingTask,
  stopViewingTask,
  onViewingEvent,
  offViewingEvent,
  onEditingEvent,
  offEditingEvent,
  startEditingTask,
  stopEditingTask,
} from '@/lib/socket'

interface TaskDetailProps {
  taskId: string
}

export default function TaskDetail({ taskId }: TaskDetailProps) {
  const { data: currentUser } = useUser()
  const queryClient = useQueryClient()
  const [description, setDescription] = useState('')
  const [newComment, setNewComment] = useState('')
  const [viewers, setViewers] = useState<Array<{ userId: string; userName: string }>>([])
  const [editors, setEditors] = useState<Array<{ userId: string; userName: string }>>([])
  const [isEditingDescription, setIsEditingDescription] = useState(false)

  // Fetch task
  const { data: task, isLoading: taskLoading } = useQuery<Task>({
    queryKey: ['task', taskId],
    queryFn: async () => {
      const response = await fetch(`/api/tasks/${taskId}`)
      if (!response.ok) throw new Error('Failed to fetch task')
      const data = await response.json()
      setDescription(data.description || '')
      return data
    },
  })

  // Fetch comments
  const { data: comments = [], refetch: refetchComments } = useQuery<TaskComment[]>({
    queryKey: ['task', taskId, 'comments'],
    queryFn: async () => {
      const response = await fetch(`/api/tasks/${taskId}/comments`)
      if (!response.ok) throw new Error('Failed to fetch comments')
      return response.json()
    },
  })

  // Fetch activities
  const { data: activitiesData, refetch: refetchActivities } = useQuery<{
    activities: TaskActivity[]
    total: number
    hasMore: boolean
  }>({
    queryKey: ['task', taskId, 'activities', 1],
    queryFn: async () => {
      const response = await fetch(`/api/tasks/${taskId}/activities?page=1&limit=20`)
      if (!response.ok) throw new Error('Failed to fetch activities')
      return response.json()
    },
  })

  // Fetch attachments
  const { data: attachments = [], refetch: refetchAttachments } = useQuery<TaskAttachment[]>({
    queryKey: ['task', taskId, 'attachments'],
    queryFn: async () => {
      const response = await fetch(`/api/tasks/${taskId}/attachments`)
      if (!response.ok) throw new Error('Failed to fetch attachments')
      return response.json()
    },
  })

  // Fetch users for mentions
  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: async () => {
      // In a real app, you'd have a users endpoint
      // For now, we'll extract users from comments and activities
      const allUsers = new Map<string, User>()
      comments.forEach((c) => {
        if (c.user) allUsers.set(c.user.id, c.user)
      })
      activitiesData?.activities.forEach((a) => {
        if (a.user) allUsers.set(a.user.id, a.user)
      })
      if (currentUser) allUsers.set(currentUser.id, currentUser)
      return Array.from(allUsers.values())
    },
    enabled: !!comments.length || !!activitiesData?.activities.length,
  })

  // Update task description mutation
  const updateDescriptionMutation = useMutation({
    mutationFn: async (newDescription: string) => {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: newDescription }),
      })
      if (!response.ok) throw new Error('Failed to update description')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task', taskId] })
      setIsEditingDescription(false)
    },
  })

  // Create comment mutation
  const createCommentMutation = useMutation({
    mutationFn: async ({ content, parentId }: { content: string; parentId?: string }) => {
      const response = await fetch(`/api/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, parentId }),
      })
      if (!response.ok) throw new Error('Failed to create comment')
      return response.json()
    },
    onSuccess: () => {
      refetchComments()
      refetchActivities()
    },
  })

  // Update comment mutation
  const updateCommentMutation = useMutation({
    mutationFn: async ({ commentId, content }: { commentId: string; content: string }) => {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (!response.ok) throw new Error('Failed to update comment')
      return response.json()
    },
    onSuccess: () => {
      refetchComments()
    },
  })

  // Delete comment mutation
  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete comment')
    },
    onSuccess: () => {
      refetchComments()
      refetchActivities()
    },
  })

  // Upload attachment mutation
  const uploadAttachmentMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData()
      formData.append('file', file)
      const response = await fetch(`/api/tasks/${taskId}/attachments`, {
        method: 'POST',
        body: formData,
      })
      if (!response.ok) throw new Error('Failed to upload attachment')
      return response.json()
    },
    onSuccess: () => {
      refetchAttachments()
      refetchActivities()
    },
  })

  // Delete attachment mutation
  const deleteAttachmentMutation = useMutation({
    mutationFn: async (attachmentId: string) => {
      const response = await fetch(`/api/attachments/${attachmentId}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete attachment')
    },
    onSuccess: () => {
      refetchAttachments()
      refetchActivities()
    },
  })

  // Handle viewing task (socket)
  useEffect(() => {
    if (!taskId) return

    const handleViewingStarted = (data: {
      userId: string
      userName: string
      viewers: Array<{ userId: string; userName: string }>
    }) => {
      if (data.userId !== currentUser?.id) {
        setViewers(data.viewers)
      }
    }

    const handleViewingStopped = (data: { userId: string; userName: string }) => {
      setViewers((prev) => prev.filter((v) => v.userId !== data.userId))
    }

    startViewingTask(taskId).catch(console.error)
    onViewingEvent('task:viewing:started', handleViewingStarted)
    onViewingEvent('task:viewing:stopped', handleViewingStopped)

    return () => {
      offViewingEvent('task:viewing:started', handleViewingStarted)
      offViewingEvent('task:viewing:stopped', handleViewingStopped)
      stopViewingTask(taskId).catch(console.error)
    }
  }, [taskId, currentUser])

  // Handle collaborative editing indicators
  useEffect(() => {
    if (!taskId) return

    const handleEditingStarted = (data: { userId: string; userName: string }) => {
      if (data.userId !== currentUser?.id) {
        setEditors((prev) => {
          if (prev.some((e) => e.userId === data.userId)) return prev
          return [...prev, { userId: data.userId, userName: data.userName }]
        })
      }
    }

    const handleEditingStopped = (data: { userId: string; userName: string }) => {
      setEditors((prev) => prev.filter((e) => e.userId !== data.userId))
    }

    onEditingEvent('task:editing:user:started', handleEditingStarted)
    onEditingEvent('task:editing:user:stopped', handleEditingStopped)

    return () => {
      offEditingEvent('task:editing:user:started', handleEditingStarted)
      offEditingEvent('task:editing:user:stopped', handleEditingStopped)
    }
  }, [taskId, currentUser])

  const handleSaveDescription = () => {
    updateDescriptionMutation.mutate(description)
  }

  const handlePostComment = async () => {
    if (!newComment.trim()) return
    await createCommentMutation.mutateAsync({ content: newComment })
    setNewComment('')
  }

  const handleLoadMoreActivities = async (page: number) => {
    const response = await fetch(`/api/tasks/${taskId}/activities?page=${page}&limit=20`)
    if (!response.ok) throw new Error('Failed to load activities')
    return response.json()
  }

  if (taskLoading) {
    return <div className="card">Loading task...</div>
  }

  if (!task) {
    return <div className="card">Task not found</div>
  }

  return (
    <div className="task-detail">
      <div className="task-header">
        <Link href="/tasks" className="back-link">
          ← Back to Tasks
        </Link>
        <h1>{task.title}</h1>
        <div className="task-meta">
          <span className={`status status-${task.status}`}>{task.status}</span>
          {task.completed && <span className="completed">✓ Completed</span>}
        </div>
      </div>

      {/* Collaborative editing indicators */}
      {(viewers.length > 0 || editors.length > 0) && (
        <div className="collaboration-indicators">
          {viewers.length > 0 && (
            <div className="viewers">
              <span>Viewing: </span>
              {viewers.map((v) => (
                <span key={v.userId} className="user-badge">
                  {v.userName}
                </span>
              ))}
            </div>
          )}
          {editors.length > 0 && (
            <div className="editors">
              <span>Editing: </span>
              {editors.map((e) => (
                <span key={e.userId} className="user-badge editing">
                  {e.userName}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Description with rich text editor */}
      <div className="task-section">
        <div className="section-header">
          <h2>Description</h2>
          {!isEditingDescription && (
            <button
              type="button"
              onClick={() => setIsEditingDescription(true)}
              className="edit-button"
            >
              Edit
            </button>
          )}
        </div>
        {isEditingDescription ? (
          <div>
            <RichTextEditor
              content={description}
              onChange={setDescription}
              placeholder="Add a description..."
              taskId={taskId}
              currentUser={currentUser}
              users={users}
              editable={true}
              collaborativeEditing={true}
            />
            <div className="edit-actions">
              <button
                type="button"
                onClick={handleSaveDescription}
                className="save-button"
                disabled={updateDescriptionMutation.isPending}
              >
                {updateDescriptionMutation.isPending ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditingDescription(false)
                  setDescription(task.description || '')
                }}
                className="cancel-button"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div
            className="description-content"
            dangerouslySetInnerHTML={{ __html: description || '<p>No description</p>' }}
          />
        )}
      </div>

      {/* File Attachments */}
      <div className="task-section">
        <FileAttachments
          attachments={attachments}
          currentUser={currentUser}
          onDelete={async (id) => {
            await deleteAttachmentMutation.mutateAsync(id)
          }}
          onUpload={async (file) => {
            await uploadAttachmentMutation.mutateAsync(file)
          }}
          taskId={taskId}
        />
      </div>

      {/* Comments */}
      <div className="task-section">
        <h2>Comments ({comments.length})</h2>
        <div className="new-comment">
          <RichTextEditor
            content={newComment}
            onChange={setNewComment}
            placeholder="Write a comment..."
            users={users}
            editable={true}
          />
          <div className="comment-actions">
            <button
              type="button"
              onClick={handlePostComment}
              className="post-button"
              disabled={!newComment.trim() || createCommentMutation.isPending}
            >
              {createCommentMutation.isPending ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </div>
        <div className="comments-list">
          {comments.length === 0 ? (
            <div className="empty-state">No comments yet</div>
          ) : (
            comments.map((comment) => (
              <CommentThread
                key={comment.id}
                comment={comment}
                currentUser={currentUser}
                users={users}
                onReply={async (parentId, content) => {
                  await createCommentMutation.mutateAsync({ content, parentId })
                }}
                onEdit={async (commentId, content) => {
                  await updateCommentMutation.mutateAsync({ commentId, content })
                }}
                onDelete={async (commentId) => {
                  await deleteCommentMutation.mutateAsync(commentId)
                }}
              />
            ))
          )}
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="task-section">
        <ActivityTimeline
          taskId={taskId}
          initialActivities={activitiesData?.activities || []}
          hasMore={activitiesData?.hasMore || false}
          onLoadMore={handleLoadMoreActivities}
        />
      </div>

      <style jsx>{`
        .task-detail {
          max-width: 1200px;
          margin: 0 auto;
          padding: 24px;
        }
        .task-header {
          margin-bottom: 24px;
        }
        .back-link {
          color: #0066cc;
          text-decoration: none;
          margin-bottom: 16px;
          display: inline-block;
        }
        .back-link:hover {
          text-decoration: underline;
        }
        .task-header h1 {
          margin: 16px 0;
          color: #333;
        }
        .task-meta {
          display: flex;
          gap: 12px;
          align-items: center;
        }
        .status {
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
        }
        .status-todo {
          background: #e3f2fd;
          color: #1976d2;
        }
        .status-in-progress {
          background: #fff3e0;
          color: #f57c00;
        }
        .status-done {
          background: #e8f5e9;
          color: #388e3c;
        }
        .completed {
          color: #388e3c;
          font-weight: 600;
        }
        .collaboration-indicators {
          background: #f5f5f5;
          padding: 12px;
          border-radius: 8px;
          margin-bottom: 24px;
          display: flex;
          gap: 16px;
          font-size: 14px;
        }
        .user-badge {
          background: #e3f2fd;
          color: #1976d2;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 12px;
          margin-left: 4px;
        }
        .user-badge.editing {
          background: #fff3e0;
          color: #f57c00;
        }
        .task-section {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 24px;
          margin-bottom: 24px;
        }
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .section-header h2 {
          margin: 0;
          color: #333;
        }
        .edit-button {
          padding: 6px 12px;
          border: 1px solid #ddd;
          background: white;
          color: #666;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
        }
        .edit-button:hover {
          background: #f5f5f5;
        }
        .description-content {
          color: #333;
          line-height: 1.6;
        }
        .description-content :global(p) {
          margin: 12px 0;
        }
        .edit-actions {
          display: flex;
          gap: 8px;
          margin-top: 12px;
        }
        .save-button,
        .cancel-button {
          padding: 8px 16px;
          border: 1px solid #ddd;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
        }
        .save-button {
          background: #0066cc;
          color: white;
          border-color: #0066cc;
        }
        .save-button:hover:not(:disabled) {
          background: #0052a3;
        }
        .save-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .cancel-button {
          background: white;
          color: #666;
        }
        .cancel-button:hover {
          background: #f5f5f5;
        }
        .new-comment {
          margin-bottom: 24px;
        }
        .comment-actions {
          display: flex;
          gap: 8px;
          margin-top: 12px;
        }
        .post-button {
          padding: 8px 16px;
          background: #0066cc;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
        }
        .post-button:hover:not(:disabled) {
          background: #0052a3;
        }
        .post-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .comments-list {
          margin-top: 24px;
        }
        .empty-state {
          color: #666;
          text-align: center;
          padding: 32px;
        }
      `}</style>
    </div>
  )
}
