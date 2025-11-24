'use client'

import { useState } from 'react'
import { useRegister } from '@/lib/hooks/useAuth'

export default function RegisterForm() {
  const [error, setError] = useState('')
  const registerMutation = useRegister()

  async function handleSubmit(formData: FormData) {
    setError('')
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const name = formData.get('name') as string

    if (!email || !password || !name) {
      setError('All fields are required')
      return
    }

    try {
      await registerMutation.mutateAsync({ email, password, name })
    } catch (err: any) {
      setError(err.message || 'Registration failed')
    }
  }

  return (
    <form action={handleSubmit} className="card">
      {error && (
        <div style={{ color: '#c33', marginBottom: '1rem' }}>{error}</div>
      )}
      
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="name" style={{ display: 'block', marginBottom: '0.5rem' }}>
          Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          style={{ width: '100%', padding: '0.5rem' }}
        />
      </div>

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
        disabled={registerMutation.isPending}
        className="btn btn-primary"
        style={{ width: '100%' }}
      >
        {registerMutation.isPending ? 'Registering...' : 'Register'}
      </button>

      <div style={{ marginTop: '1rem', textAlign: 'center' }}>
        <a href="/login" style={{ color: '#0066cc' }}>
          Already have an account? Login
        </a>
      </div>
    </form>
  )
}

