// useRole Hook - Frontend role-based access control hook
// Mirrors backend/middleware/role.middleware.js

import { useMemo, useCallback } from 'react';
import { useAuth } from './useAuth';

// Role hierarchy (higher number = more permissions)
const ROLE_HIERARCHY = {
  viewer: 1,
  member: 2,
  contributor: 3,
  reviewer: 4,
  manager: 5,
  admin: 6,
  superadmin: 7,
};

// Permission definitions
const PERMISSIONS = {
  // Organisation permissions
  'org:create': ['admin', 'superadmin'],
  'org:read': ['viewer', 'member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'org:update': ['manager', 'admin', 'superadmin'],
  'org:delete': ['admin', 'superadmin'],
  'org:manage_members': ['manager', 'admin', 'superadmin'],
  'org:manage_settings': ['admin', 'superadmin'],

  // Document permissions
  'doc:create': ['member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'doc:read': ['viewer', 'member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'doc:update': ['contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'doc:delete': ['manager', 'admin', 'superadmin'],
  'doc:share': ['reviewer', 'manager', 'admin', 'superadmin'],

  // Contribution permissions
  'contrib:create': ['member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin', 'ngo_admin', 'finance_officer'],
  'contrib:read': ['viewer', 'member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'contrib:update': ['contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'contrib:submit': ['contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'contrib:approve': ['reviewer', 'manager', 'admin', 'superadmin'],
  'contrib:reject': ['reviewer', 'manager', 'admin', 'superadmin'],

  // Programme permissions
  'prog:create': ['manager', 'admin', 'superadmin'],
  'prog:read': ['viewer', 'member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'prog:update': ['manager', 'admin', 'superadmin'],
  'prog:delete': ['admin', 'superadmin'],
  'prog:publish': ['manager', 'admin', 'superadmin'],
  'prog:manage_applications': ['reviewer', 'manager', 'admin', 'superadmin'],

  // Assignment permissions
  'assign:create': ['manager', 'admin', 'superadmin'],
  'assign:read': ['viewer', 'member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'assign:update': ['manager', 'admin', 'superadmin'],
  'assign:review': ['reviewer', 'manager', 'admin', 'superadmin'],

  // Activity permissions
  'activity:create': ['member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'activity:read': ['viewer', 'member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin'],

  // Attestation permissions
  'attest:create': ['contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'attest:read': ['viewer', 'member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'attest:verify': ['reviewer', 'manager', 'admin', 'superadmin'],

  // Disbursement permissions
  'disb:create': ['manager', 'admin', 'superadmin'],
  'disb:read': ['viewer', 'member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'disb:process': ['manager', 'admin', 'superadmin'],
  'disb:schedule': ['manager', 'admin', 'superadmin'],

  // Compliance permissions
  'compliance:read': ['reviewer', 'manager', 'admin', 'superadmin'],
  'compliance:manage': ['admin', 'superadmin'],
  'compliance:audit': ['admin', 'superadmin'],

  // Ledger permissions
  'ledger:read': ['viewer', 'member', 'contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'ledger:create': ['contributor', 'reviewer', 'manager', 'admin', 'superadmin'],
  'ledger:manage': ['manager', 'admin', 'superadmin'],
  'ledger:reconcile': ['admin', 'superadmin'],
};

export function useRole() {
  const { user } = useAuth();

  const userRole = useMemo(() => {
    if (!user) return 'viewer';
    return user.role || user.organisationRole || 'member';
  }, [user]);

  const userRoleLevel = useMemo(() => {
    return ROLE_HIERARCHY[userRole] || 0;
  }, [userRole]);

  // Check if user has specific permission
  const hasPermission = useCallback((permission) => {
    const allowedRoles = PERMISSIONS[permission];
    if (!allowedRoles) return false;
    return allowedRoles.includes(userRole);
  }, [userRole]);

  // Check if user has any of the permissions
  const hasAnyPermission = useCallback((permissions) => {
    return permissions.some(hasPermission);
  }, [hasPermission]);

  // Check if user has all permissions
  const hasAllPermissions = useCallback((permissions) => {
    return permissions.every(hasPermission);
  }, [hasPermission]);

  // Check if user role is at least a certain level
  const hasRoleLevel = useCallback((minRole) => {
    const minLevel = ROLE_HIERARCHY[minRole] || 0;
    return userRoleLevel >= minLevel;
  }, [userRoleLevel]);

  // Check if user is admin or above
  const isAdmin = useMemo(() => {
    return hasRoleLevel('admin');
  }, [hasRoleLevel]);

  // Check if user is manager or above
  const isManager = useMemo(() => {
    return hasRoleLevel('manager');
  }, [hasRoleLevel]);

  // Check if user is reviewer or above
  const isReviewer = useMemo(() => {
    return hasRoleLevel('reviewer');
  }, [hasRoleLevel]);

  // Get organisation-specific role
  const getOrgRole = useCallback((orgId) => {
    if (!user?.organisations) return 'viewer';
    const org = user.organisations.find(o => o.id === orgId);
    return org?.role || 'viewer';
  }, [user]);

  // Check permission within specific organisation
  const hasOrgPermission = useCallback((orgId, permission) => {
    const orgRole = getOrgRole(orgId);
    const allowedRoles = PERMISSIONS[permission];
    if (!allowedRoles) return false;
    return allowedRoles.includes(orgRole);
  }, [getOrgRole]);

  return {
    role: userRole,
    roleLevel: userRoleLevel,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRoleLevel,
    isAdmin,
    isManager,
    isReviewer,
    getOrgRole,
    hasOrgPermission,
    ROLE_HIERARCHY,
    PERMISSIONS,
  };
}

export default useRole;