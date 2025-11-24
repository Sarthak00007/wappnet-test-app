import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getTask } from '@/app/actions/tasks'
import TaskModal from '@/components/TaskModal'
import LoadingSpinner from '@/components/LoadingSpinner'

export default async function TaskModalPage({
  params,
}: {
  params: { id: string }
}) {
  const task = await getTask(params.id)

  if (!task) {
    redirect('/tasks')
  }

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <TaskModal task={task} />
    </Suspense>
  )
}

