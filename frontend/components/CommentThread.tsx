'use client'

import { useState } from 'react'
import { TaskComment, User } from '@/lib/types'
import RichTextEditor from './RichTextEditor'
import { formatDistanceToNow } from 'date-fns'

interface CommentThreadProps {
  comment: TaskComment
  currentUser?: User
  users?: User[]
  onReply: (parentId: string, content: string) => Promise<void>
  onEdit: (commentId: string, content: string) => Promise<void>
  onDelete: (commentId: string) => Promise<void>
  level?: number
}

export default function CommentThread({
  comment,
  currentUser,
  users = [],
  onReply,
  onEdit,
  onDelete,
  level = 0,
}: CommentThreadProps) {
  const [isReplying, setIsReplying] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [replyContent, setReplyContent] = useState('')
  const [editContent, setEditContent] = useState(comment.content)

  const handleReply = async () => {
    if (!replyContent.trim()) return
    await onReply(comment.id, replyContent)
    setReplyContent('')
    setIsReplying(false)
  }

  const handleEdit = async () => {
    if (!editContent.trim()) return
    await onEdit(comment.id, editContent)
    setIsEditing(false)
  }

  const canEdit = currentUser?.id === comment.userId
  const canDelete = currentUser?.id === comment.userId

  return (
    <div className={`comment-thread ${level > 0 ? 'reply' : ''}`}>
      <div className="comment">
        <div className="comment-header">
          <div className="comment-author">
            <strong>{comment.user.name}</strong>
            <span className="comment-time">
              {formatDistanceToNow(new Date(comment.createdAt), {
                addSuffix: true,
              })}
            </span>
          </div>
          {(canEdit || canDelete) && (
            <div className="comment-actions">
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setIsEditing(!isEditing)}
                  className="action-button"
                >
                  Edit
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(comment.id)}
                  className="action-button delete"
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>

        {isEditing ? (
          <div className="comment-edit">
            <RichTextEditor
              content={editContent}
              onChange={setEditContent}
              placeholder="Edit your comment..."
              users={users}
              editable={true}
            />
            <div className="comment-edit-actions">
              <button
                type="button"
                onClick={handleEdit}
                className="save-button"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false)
                  setEditContent(comment.content)
                }}
                className="cancel-button"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div
            className="comment-content"
            dangerouslySetInnerHTML={{ __html: comment.content }}
          />
        )}

        {!isEditing && (
          <div className="comment-footer">
            <button
              type="button"
              onClick={() => setIsReplying(!isReplying)}
              className="reply-button"
            >
              Reply
            </button>
          </div>
        )}
      </div>

      {isReplying && (
        <div className="comment-reply-form">
          <RichTextEditor
            content={replyContent}
            onChange={setReplyContent}
            placeholder="Write a reply..."
            users={users}
            editable={true}
          />
          <div className="comment-reply-actions">
            <button
              type="button"
              onClick={handleReply}
              className="save-button"
            >
              Post Reply
            </button>
            <button
              type="button"
              onClick={() => {
                setIsReplying(false)
                setReplyContent('')
              }}
              className="cancel-button"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div className="comment-replies">
          {comment.replies.map((reply) => (
            <CommentThread
              key={reply.id}
              comment={reply}
              currentUser={currentUser}
              users={users}
              onReply={onReply}
              onEdit={onEdit}
              onDelete={onDelete}
              level={level + 1}
            />
          ))}
        </div>
      )}

      <style jsx>{`
        .comment-thread {
          margin-bottom: 16px;
        }
        .comment-thread.reply {
          margin-left: 32px;
          padding-left: 16px;
          border-left: 2px solid #e0e0e0;
        }
        .comment {
          background: #f9f9f9;
          border-radius: 8px;
          padding: 12px;
        }
        .comment-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 8px;
        }
        .comment-author {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .comment-author strong {
          color: #333;
        }
        .comment-time {
          font-size: 12px;
          color: #666;
        }
        .comment-actions {
          display: flex;
          gap: 8px;
        }
        .action-button {
          padding: 4px 8px;
          border: none;
          background: transparent;
          color: #0066cc;
          cursor: pointer;
          font-size: 12px;
        }
        .action-button:hover {
          text-decoration: underline;
        }
        .action-button.delete {
          color: #d32f2f;
        }
        .comment-content {
          color: #333;
          line-height: 1.6;
          margin-bottom: 8px;
        }
        .comment-content :global(p) {
          margin: 8px 0;
        }
        .comment-content :global(ul),
        .comment-content :global(ol) {
          margin: 8px 0;
          padding-left: 24px;
        }
        .comment-footer {
          margin-top: 8px;
        }
        .reply-button {
          padding: 4px 8px;
          border: none;
          background: transparent;
          color: #0066cc;
          cursor: pointer;
          font-size: 12px;
        }
        .reply-button:hover {
          text-decoration: underline;
        }
        .comment-edit,
        .comment-reply-form {
          margin-top: 12px;
        }
        .comment-edit-actions,
        .comment-reply-actions {
          display: flex;
          gap: 8px;
          margin-top: 8px;
        }
        .save-button,
        .cancel-button {
          padding: 6px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
        }
        .save-button {
          background: #0066cc;
          color: white;
        }
        .save-button:hover {
          background: #0052a3;
        }
        .cancel-button {
          background: white;
          color: #666;
        }
        .cancel-button:hover {
          background: #f5f5f5;
        }
        .comment-replies {
          margin-top: 16px;
        }
      `}</style>
    </div>
  )
}

