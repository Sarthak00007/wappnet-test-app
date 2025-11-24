import { Role } from './types';

/**
 * Check if user has a specific role
 */
export function hasRole(userRole: Role | undefined, requiredRole: Role): boolean {
  if (!userRole) return false;
  return userRole === requiredRole;
}

/**
 * Check if user has any of the required roles
 */
export function hasAnyRole(userRole: Role | undefined, requiredRoles: Role[]): boolean {
  if (!userRole) return false;
  return requiredRoles.includes(userRole);
}

/**
 * Check if user is admin
 */
export function isAdmin(userRole: Role | undefined): boolean {
  return hasRole(userRole, Role.ADMIN);
}

/**
 * Check if user is manager or admin
 */
export function isManagerOrAdmin(userRole: Role | undefined): boolean {
  return hasAnyRole(userRole, [Role.MANAGER, Role.ADMIN]);
}

/**
 * Check if user can perform admin actions
 */
export function canPerformAdminAction(userRole: Role | undefined): boolean {
  return isAdmin(userRole);
}

/**
 * Check if user can perform manager actions
 */
export function canPerformManagerAction(userRole: Role | undefined): boolean {
  return isManagerOrAdmin(userRole);
}

