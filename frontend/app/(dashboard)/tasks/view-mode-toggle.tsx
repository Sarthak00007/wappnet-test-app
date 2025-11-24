'use client'

import { useRouter, useSearchParams } from 'next/navigation'

export type ViewMode = 'list' | 'kanban' | 'calendar' | 'timeline'

export default function ViewModeToggle() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentView = (searchParams.get('view') || 'list') as ViewMode

  function setViewMode(mode: ViewMode) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('view', mode)
    router.push(`/tasks?${params.toString()}`)
  }

  const views: { mode: ViewMode; label: string }[] = [
    { mode: 'list', label: 'List' },
    { mode: 'kanban', label: 'Kanban' },
    { mode: 'calendar', label: 'Calendar' },
    { mode: 'timeline', label: 'Timeline' },
  ]

  return (
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
      {views.map((view) => (
        <button
          key={view.mode}
          className={currentView === view.mode ? 'btn btn-primary' : 'btn btn-secondary'}
          onClick={() => setViewMode(view.mode)}
          style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
        >
          {view.label}
        </button>
      ))}
    </div>
  )
}

