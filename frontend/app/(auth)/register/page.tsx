import { Suspense } from 'react'
import RegisterForm from './register-form'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/actions/auth'

export default async function RegisterPage() {
  const user = await getCurrentUser()
  
  if (user) {
    redirect('/tasks')
  }

  return (
    <div className="container" style={{ maxWidth: '400px', margin: '2rem auto' }}>
      <h1>Register</h1>
      <Suspense fallback={<div>Loading...</div>}>
        <RegisterForm />
      </Suspense>
    </div>
  )
}

