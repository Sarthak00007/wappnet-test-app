import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/actions/auth'
import DashboardHeader from './dashboard-header'
import LoadingSpinner from '@/components/LoadingSpinner'

export default async function DashboardLayout({
  children,
  modal,
}: {
  children: React.ReactNode
  modal: React.ReactNode
}) {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/login')
  }

  return (
    <div className="dashboard-layout">
      <Suspense fallback={<LoadingSpinner />}>
        <DashboardHeader user={user} />
      </Suspense>
      <main className="container">
        {children}
      </main>
      {modal}
    </div>
  )
}

