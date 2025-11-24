'use client'

import { useState } from 'react'
import { useLogin } from '@/lib/hooks/useAuth'

export default function LoginForm() {
  const [error, setError] = useState('')
  const loginMutation = useLogin()

  async function handleSubmit(formData: FormData) {
    setError('')
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    if (!email || !password) {
      setError('Email and password are required')
      return
    }

    try {
      await loginMutation.mutateAsync({ email, password })
    } catch (err: any) {
      setError(err.message || 'Login failed')
    }
  }

  return (
    <form action={handleSubmit} className="card">
      {error && (
        <div style={{ color: '#c33', marginBottom: '1rem' }}>{error}</div>
      )}
      
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="email" style={{ display: 'block', marginBottom: '0.5rem' }}>
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          style={{ width: '100%', padding: '0.5rem' }}
        />
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="password" style={{ display: 'block', marginBottom: '0.5rem' }}>
          Password
        </label>
        <input
          type="password"
          id="password"
          name="password"
          required
          style={{ width: '100%', padding: '0.5rem' }}
        />
      </div>

      <button
        type="submit"
        disabled={loginMutation.isPending}
        className="btn btn-primary"
        style={{ width: '100%' }}
      >
        {loginMutation.isPending ? 'Logging in...' : 'Login'}
      </button>

      <div style={{ marginTop: '1rem', textAlign: 'center' }}>
        <a href="/register" style={{ color: '#0066cc' }}>
          Don't have an account? Register
        </a>
      </div>
    </form>
  )
}

