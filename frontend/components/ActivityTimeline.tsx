'use client'

import { useEffect, useRef, useState } from 'react'
import { TaskActivity, ActivityType } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'

interface ActivityTimelineProps {
  taskId: string
  initialActivities?: TaskActivity[]
  hasMore?: boolean
  onLoadMore: (page: number) => Promise<{
    activities: TaskActivity[]
    hasMore: boolean
  }>
}

export default function ActivityTimeline({
  taskId,
  initialActivities = [],
  hasMore: initialHasMore = false,
  onLoadMore,
}: ActivityTimelineProps) {
  const [activities, setActivities] = useState<TaskActivity[]>(initialActivities)
  const [hasMore, setHasMore] = useState(initialHasMore)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const observerTarget = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadMore()
        }
      },
      { threshold: 0.1 }
    )

    if (observerTarget.current) {
      observer.observe(observerTarget.current)
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current)
      }
    }
  }, [hasMore, loading])

  const loadMore = async () => {
    if (loading) return
    setLoading(true)
    try {
      const nextPage = page + 1
      const result = await onLoadMore(nextPage)
      setActivities((prev) => [...prev, ...result.activities])
      setHasMore(result.hasMore)
      setPage(nextPage)
    } catch (error) {
      console.error('Failed to load more activities:', error)
    } finally {
      setLoading(false)
    }
  }

  const getActivityMessage = (activity: TaskActivity): string => {
    const userName = activity.user.name
    switch (activity.type) {
      case ActivityType.CREATED:
        return `${userName} created this task`
      case ActivityType.UPDATED:
        return `${userName} updated this task`
      case ActivityType.DELETED:
        return `${userName} deleted this task`
      case ActivityType.STATUS_CHANGED:
        const newStatus = activity.metadata?.newStatus || 'unknown'
        return `${userName} changed status to ${newStatus}`
      case ActivityType.ASSIGNED:
        const assignedUsers = activity.metadata?.userIds || []
        return `${userName} assigned ${assignedUsers.length} user(s)`
      case ActivityType.UNASSIGNED:
        return `${userName} unassigned users`
      case ActivityType.COMMENT_ADDED:
        return `${userName} added a comment`
      case ActivityType.ATTACHMENT_ADDED:
        const filename = activity.metadata?.filename || 'a file'
        return `${userName} attached ${filename}`
      case ActivityType.ATTACHMENT_REMOVED:
        const removedFilename = activity.metadata?.filename || 'a file'
        return `${userName} removed ${removedFilename}`
      default:
        return `${userName} performed an action`
    }
  }

  const getActivityIcon = (type: ActivityType): string => {
    switch (type) {
      case ActivityType.CREATED:
        return '✨'
      case ActivityType.UPDATED:
        return '✏️'
      case ActivityType.DELETED:
        return '🗑️'
      case ActivityType.STATUS_CHANGED:
        return '🔄'
      case ActivityType.ASSIGNED:
        return '👤'
      case ActivityType.UNASSIGNED:
        return '👥'
      case ActivityType.COMMENT_ADDED:
        return '💬'
      case ActivityType.ATTACHMENT_ADDED:
        return '📎'
      case ActivityType.ATTACHMENT_REMOVED:
        return '📤'
      default:
        return '•'
    }
  }

  return (
    <div className="activity-timeline">
      <h3>Activity Timeline</h3>
      {activities.length === 0 ? (
        <div className="empty-state">No activity yet</div>
      ) : (
        <div className="timeline">
          {activities.map((activity, index) => (
            <div key={activity.id} className="timeline-item">
              <div className="timeline-marker">
                <span className="icon">{getActivityIcon(activity.type)}</span>
              </div>
              <div className="timeline-content">
                <div className="activity-message">
                  {getActivityMessage(activity)}
                </div>
                <div className="activity-time">
                  {formatDistanceToNow(new Date(activity.createdAt), {
                    addSuffix: true,
                  })}
                </div>
              </div>
            </div>
          ))}
          {hasMore && (
            <div ref={observerTarget} className="load-more-trigger">
              {loading && <div className="loading">Loading more...</div>}
            </div>
          )}
        </div>
      )}
      <style jsx>{`
        .activity-timeline {
          padding: 16px;
        }
        .activity-timeline h3 {
          margin: 0 0 16px 0;
          color: #333;
        }
        .empty-state {
          color: #666;
          text-align: center;
          padding: 32px;
        }
        .timeline {
          position: relative;
        }
        .timeline-item {
          display: flex;
          gap: 12px;
          margin-bottom: 16px;
          position: relative;
        }
        .timeline-item:not(:last-child)::after {
          content: '';
          position: absolute;
          left: 12px;
          top: 32px;
          bottom: -16px;
          width: 2px;
          background: #e0e0e0;
        }
        .timeline-marker {
          flex-shrink: 0;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f5f5f5;
          border-radius: 50%;
          border: 2px solid #ddd;
        }
        .timeline-marker .icon {
          font-size: 12px;
        }
        .timeline-content {
          flex: 1;
          padding-top: 2px;
        }
        .activity-message {
          color: #333;
          margin-bottom: 4px;
        }
        .activity-time {
          font-size: 12px;
          color: #666;
        }
        .load-more-trigger {
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .loading {
          color: #666;
          font-size: 14px;
        }
      `}</style>
    </div>
  )
}

