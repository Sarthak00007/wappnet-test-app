'use client'

import { use } from 'react'
import TaskDetail from '@/components/TaskDetail'

export default function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string }
}) {
  // Handle both sync and async params (Next.js 14 vs 15)
  const resolvedParams = typeof params === 'object' && 'then' in params
    ? use(params)
    : params

  return <TaskDetail taskId={resolvedParams.id} />
}

