'use client'

import { useMemo } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay } from 'date-fns'
import { Task } from '@/lib/types'
import Link from 'next/link'

interface CalendarViewProps {
  tasks: Task[]
}

export default function CalendarView({ tasks }: CalendarViewProps) {
  const currentDate = new Date()
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Get first day of week for the month start
  const firstDayOfWeek = monthStart.getDay()
  const emptyDays = Array.from({ length: firstDayOfWeek }, (_, i) => i)

  // Group tasks by date
  const tasksByDate = useMemo(() => {
    const grouped: Record<string, Task[]> = {}
    tasks.forEach((task) => {
      const taskDate = format(new Date(task.createdAt), 'yyyy-MM-dd')
      if (!grouped[taskDate]) {
        grouped[taskDate] = []
      }
      grouped[taskDate].push(task)
    })
    return grouped
  }, [tasks])

  const getTasksForDate = (date: Date): Task[] => {
    const dateKey = format(date, 'yyyy-MM-dd')
    return tasksByDate[dateKey] || []
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done':
        return '#d4edda'
      case 'in-progress':
        return '#fff3cd'
      default:
        return '#e3e3e3'
    }
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
        }}
      >
        <h2 style={{ margin: 0 }}>
          {format(currentDate, 'MMMM yyyy')}
        </h2>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '0.5rem',
        }}
      >
        {/* Day headers */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div
            key={day}
            style={{
              padding: '0.75rem',
              textAlign: 'center',
              fontWeight: '600',
              fontSize: '0.9rem',
              color: '#666',
            }}
          >
            {day}
          </div>
        ))}

        {/* Empty cells for days before month start */}
        {emptyDays.map((_, index) => (
          <div key={`empty-${index}`} style={{ minHeight: '100px' }} />
        ))}

        {/* Days of the month */}
        {daysInMonth.map((day) => {
          const dayTasks = getTasksForDate(day)
          const isCurrentDay = isToday(day)
          const isCurrentMonth = isSameMonth(day, currentDate)

          return (
            <div
              key={day.toISOString()}
              style={{
                minHeight: '100px',
                border: '1px solid #e0e0e0',
                borderRadius: '4px',
                padding: '0.5rem',
                backgroundColor: isCurrentDay ? '#f0f8ff' : 'white',
                opacity: isCurrentMonth ? 1 : 0.5,
              }}
            >
              <div
                style={{
                  fontWeight: isCurrentDay ? 'bold' : 'normal',
                  marginBottom: '0.5rem',
                  fontSize: '0.9rem',
                  color: isCurrentDay ? '#007bff' : '#333',
                }}
              >
                {format(day, 'd')}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {dayTasks.slice(0, 3).map((task) => (
                  <Link
                    key={task.id}
                    href={`/tasks/${task.id}`}
                    style={{
                      fontSize: '0.75rem',
                      padding: '0.25rem 0.5rem',
                      backgroundColor: getStatusColor(task.status),
                      borderRadius: '3px',
                      textDecoration: 'none',
                      color: '#333',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={task.title}
                  >
                    {task.title}
                  </Link>
                ))}
                {dayTasks.length > 3 && (
                  <div
                    style={{
                      fontSize: '0.7rem',
                      color: '#666',
                      padding: '0.25rem',
                    }}
                  >
                    +{dayTasks.length - 3} more
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

