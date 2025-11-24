import { logoutAction } from '@/app/actions/auth'
import { User } from '@/lib/types'
import LogoutButton from './logout-button'

export default function DashboardHeader({ user }: { user: User }) {
  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem 2rem',
        backgroundColor: '#f5f5f5',
        borderBottom: '1px solid #ddd',
      }}
    >
      <div>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Task Management</h1>
        <p style={{ color: '#666', marginTop: '0.25rem', fontSize: '0.9rem' }}>
          Welcome, {user.name}!
        </p>
      </div>
      <LogoutButton />
    </header>
  )
}

