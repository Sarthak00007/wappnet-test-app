'use client'

import { useLogout } from '@/lib/hooks/useAuth'

export default function LogoutButton() {
  const logoutMutation = useLogout()

  function handleLogout() {
    logoutMutation.mutate()
  }

  return (
    <button
      onClick={handleLogout}
      disabled={logoutMutation.isPending}
      className="btn btn-secondary"
    >
      {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
    </button>
  )
}

