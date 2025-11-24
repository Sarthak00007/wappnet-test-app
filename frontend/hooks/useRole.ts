import { useAuth } from '@/contexts/AuthContext';
import { Role, hasRole, hasAnyRole, isAdmin, isManagerOrAdmin } from '@/lib/roles';

/**
 * Hook for role-based access control
 * Note: This hook requires AuthProvider in the component tree
 */
export function useRole() {
  const { user } = useAuth();
  const userRole = user?.role;

  return {
    role: userRole,
    hasRole: (role: Role) => hasRole(userRole, role),
    hasAnyRole: (roles: Role[]) => hasAnyRole(userRole, roles),
    isAdmin: () => isAdmin(userRole),
    isManagerOrAdmin: () => isManagerOrAdmin(userRole),
    isUser: () => userRole === Role.USER,
    isManager: () => userRole === Role.MANAGER,
  };
}
