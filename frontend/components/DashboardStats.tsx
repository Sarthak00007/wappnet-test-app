'use client'

import { useMemo } from 'react'
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Task } from '@/lib/types'
import { format, subDays, startOfDay } from 'date-fns'

interface DashboardStatsProps {
  tasks: Task[]
}

const COLORS = {
  todo: '#e3e3e3',
  'in-progress': '#fff3cd',
  done: '#d4edda',
}

const CHART_COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088fe']

export default function DashboardStats({ tasks }: DashboardStatsProps) {
  // Calculate statistics
  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((t) => t.completed).length
    const completionRate = total > 0 ? (completed / total) * 100 : 0

    // Status distribution
    const statusDistribution = [
      {
        name: 'To Do',
        value: tasks.filter((t) => t.status === 'todo').length,
        color: COLORS.todo,
      },
      {
        name: 'In Progress',
        value: tasks.filter((t) => t.status === 'in-progress').length,
        color: COLORS['in-progress'],
      },
      {
        name: 'Done',
        value: tasks.filter((t) => t.status === 'done').length,
        color: COLORS.done,
      },
    ]

    // Task creation timeline (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i)
      const dayStart = startOfDay(date)
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000 - 1)
      
      const dayTasks = tasks.filter((task) => {
        const taskDate = new Date(task.createdAt)
        return taskDate >= dayStart && taskDate <= dayEnd
      })

      return {
        date: format(date, 'MMM dd'),
        created: dayTasks.length,
        completed: dayTasks.filter((t) => t.completed).length,
      }
    })

    // Completion over time
    const completionTimeline = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i)
      const dayStart = startOfDay(date)
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000 - 1)
      
      const dayCompleted = tasks.filter((task) => {
        if (!task.completed) return false
        const completedDate = new Date(task.updatedAt)
        return completedDate >= dayStart && completedDate <= dayEnd
      })

      return {
        date: format(date, 'MMM dd'),
        completed: dayCompleted.length,
      }
    })

    return {
      total,
      completed,
      completionRate: Math.round(completionRate * 10) / 10,
      statusDistribution,
      creationTimeline: last7Days,
      completionTimeline,
    }
  }, [tasks])

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem',
      }}
    >
      {/* Summary Cards */}
      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Total Tasks</h3>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#333' }}>
          {stats.total}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Completed</h3>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
          {stats.completed}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Completion Rate</h3>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#007bff' }}>
          {stats.completionRate}%
        </div>
      </div>

      {/* Status Distribution Pie Chart */}
      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Status Distribution</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={stats.statusDistribution}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {stats.statusDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Task Creation Timeline */}
      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Task Creation (Last 7 Days)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={stats.creationTimeline}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="created" fill="#8884d8" name="Created" />
            <Bar dataKey="completed" fill="#82ca9d" name="Completed" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Completion Timeline */}
      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Completion Timeline (Last 7 Days)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={stats.completionTimeline}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="completed"
              stroke="#82ca9d"
              strokeWidth={2}
              name="Completed"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

