'use client'

import { useMemo } from 'react'
import { format, startOfWeek, endOfWeek, eachDayOfInterval, addWeeks, subWeeks, isSameDay } from 'date-fns'
import { Task } from '@/lib/types'
import Link from 'next/link'
import { useState } from 'react'

interface TimelineViewProps {
  tasks: Task[]
}

export default function TimelineView({ tasks }: TimelineViewProps) {
  const [currentWeek, setCurrentWeek] = useState(new Date())

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 0 })
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 0 })
  const daysInWeek = eachDayOfInterval({ start: weekStart, end: weekEnd })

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
        return '#28a745'
      case 'in-progress':
        return '#ffc107'
      default:
        return '#6c757d'
    }
  }

  const goToPreviousWeek = () => {
    setCurrentWeek(subWeeks(currentWeek, 1))
  }

  const goToNextWeek = () => {
    setCurrentWeek(addWeeks(currentWeek, 1))
  }

  const goToToday = () => {
    setCurrentWeek(new Date())
  }

  // Calculate task position and width for Gantt-style visualization
  const getTaskPosition = (task: Task, dayIndex: number) => {
    const taskDate = new Date(task.createdAt)
    const dayStart = daysInWeek[dayIndex]
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000 - 1)
    
    if (taskDate >= dayStart && taskDate <= dayEnd) {
      const hoursFromStart = taskDate.getHours() + taskDate.getMinutes() / 60
      return {
        left: `${(hoursFromStart / 24) * 100}%`,
        width: 'auto',
      }
    }
    return null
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
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button className="btn btn-secondary" onClick={goToPreviousWeek}>
            ← Previous
          </button>
          <button className="btn btn-secondary" onClick={goToToday}>
            Today
          </button>
          <button className="btn btn-secondary" onClick={goToNextWeek}>
            Next →
          </button>
        </div>
        <h2 style={{ margin: 0 }}>
          {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d, yyyy')}
        </h2>
      </div>

      <div
        style={{
          border: '1px solid #e0e0e0',
          borderRadius: '4px',
          overflow: 'hidden',
        }}
      >
        {/* Timeline header */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '200px repeat(7, 1fr)',
            backgroundColor: '#f8f9fa',
            borderBottom: '2px solid #e0e0e0',
          }}
        >
          <div
            style={{
              padding: '1rem',
              fontWeight: '600',
              borderRight: '1px solid #e0e0e0',
            }}
          >
            Task
          </div>
          {daysInWeek.map((day) => (
            <div
              key={day.toISOString()}
              style={{
                padding: '1rem',
                textAlign: 'center',
                fontWeight: '600',
                borderRight: '1px solid #e0e0e0',
              }}
            >
              <div>{format(day, 'EEE')}</div>
              <div style={{ fontSize: '0.85rem', color: '#666' }}>
                {format(day, 'MMM d')}
              </div>
            </div>
          ))}
        </div>

        {/* Timeline rows */}
        <div>
          {tasks.map((task) => {
            const taskDate = new Date(task.createdAt)
            const taskDayIndex = daysInWeek.findIndex((day) =>
              isSameDay(day, taskDate)
            )

            return (
              <div
                key={task.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '200px repeat(7, 1fr)',
                  borderBottom: '1px solid #e0e0e0',
                  minHeight: '60px',
                }}
              >
                {/* Task name */}
                <div
                  style={{
                    padding: '0.75rem',
                    borderRight: '1px solid #e0e0e0',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Link
                    href={`/tasks/${task.id}`}
                    style={{
                      textDecoration: 'none',
                      color: '#333',
                      fontWeight: '500',
                      fontSize: '0.9rem',
                    }}
                  >
                    {task.title}
                  </Link>
                </div>

                {/* Task bars for each day */}
                {daysInWeek.map((day, dayIndex) => {
                  const isTaskDay = taskDayIndex === dayIndex
                  const statusColor = getStatusColor(task.status)

                  return (
                    <div
                      key={day.toISOString()}
                      style={{
                        padding: '0.5rem',
                        borderRight: '1px solid #e0e0e0',
                        position: 'relative',
                        backgroundColor: isTaskDay ? '#f8f9fa' : 'white',
                      }}
                    >
                      {isTaskDay && (
                        <div
                          style={{
                            position: 'absolute',
                            left: '10%',
                            right: '10%',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            height: '30px',
                            backgroundColor: statusColor,
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '0.8rem',
                            fontWeight: '500',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                          }}
                          title={`${task.title} - ${task.status}`}
                        >
                          {task.status === 'done' ? '✓' : task.status === 'in-progress' ? '⟳' : '○'}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div
        style={{
          marginTop: '1.5rem',
          display: 'flex',
          gap: '1.5rem',
          fontSize: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div
            style={{
              width: '20px',
              height: '20px',
              backgroundColor: '#6c757d',
              borderRadius: '4px',
            }}
          />
          <span>To Do</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div
            style={{
              width: '20px',
              height: '20px',
              backgroundColor: '#ffc107',
              borderRadius: '4px',
            }}
          />
          <span>In Progress</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div
            style={{
              width: '20px',
              height: '20px',
              backgroundColor: '#28a745',
              borderRadius: '4px',
            }}
          />
          <span>Done</span>
        </div>
      </div>
    </div>
  )
}

