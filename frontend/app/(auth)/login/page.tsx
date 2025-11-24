import { Suspense } from 'react'
import LoginForm from './login-form'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/actions/auth'

export default async function LoginPage() {
  const user = await getCurrentUser()
  
  if (user) {
    redirect('/tasks')
  }

  return (
    <div className="container" style={{ maxWidth: '400px', margin: '2rem auto' }}>
      <h1>Login</h1>
      <Suspense fallback={<div>Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  )
}

