// AuthContext - Global authentication state management with role-based access
// Provides auth state, role, and methods to all components

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/auth/auth.service';
import { apiClient } from '../services/api.js';
import { routes } from '../routes';

// Define available roles and their permissions
export const USER_ROLES = {
  NGO_ADMIN: 'ngo_admin',
  FINANCE_OFFICER: 'finance_officer',
  FIELD_WORKER: 'field_worker',
  SUPERVISOR: 'supervisor',
  PROGRAMME_MANAGER: 'programme_manager',
};

// Role to route mapping for login redirects
export const ROLE_DEFAULT_ROUTES = {
  [USER_ROLES.NGO_ADMIN]: '/admin-dashboard',
  [USER_ROLES.FINANCE_OFFICER]: '/finance-dashboard',
  [USER_ROLES.FIELD_WORKER]: '/field-dashboard',
  [USER_ROLES.SUPERVISOR]: '/supervisor-verification-queue',
  [USER_ROLES.PROGRAMME_MANAGER]: '/admin-programmes',
};

// Pages accessible by each role
export const ROLE_PERMISSIONS = {
  [USER_ROLES.NGO_ADMIN]: [
    'admin-dashboard', 'admin-org-profile', 'admin-employees', 'admin-employees-split',
    'admin-programmes', 'admin-assignments', 'admin-settings', 'admin-users',
    'admin-organisations', 'admin-analytics', 'admin-documents', 'admin-activities',
    'admin-programmes-create', 'admin-programmes-edit',
    'finance-dashboard', 'finance-contributions', 'finance-transfers', 'finance-expense-new',
    'field-dashboard', 'field-submissions', 'field-submit-activity', 'field-entry', 'field-id-pass',
    'public-ledger', 'public-traceability',
    'verifier-dashboard', 'verifier-centre',
    'ledger-receipt',
    'supervisor-verification-queue',
    'organisations', 'organisations-create', 'organisations-detail', 'organisations-edit',
    'organisations-members', 'organisations-settings',
    'activities', 'activities-log',
    'contributions', 'contributions-create', 'contributions-detail', 'contributions-edit',
    'disbursements', 'disbursements-create', 'disbursements-detail', 'disbursements-schedule',
    'documents', 'documents-upload', 'documents-detail', 'documents-edit',
    'assignments', 'assignments-create', 'assignments-detail', 'assignments-edit',
    'programmes', 'programmes-create', 'programmes-detail', 'programmes-edit',
    'ledger', 'ledger-entries', 'ledger-detail', 'ledger-export',
    'compliance', 'compliance-list', 'compliance-reports', 'compliance-audit',
    'attestations', 'attestations-detail',
  ],
  [USER_ROLES.FINANCE_OFFICER]: [
    'finance-dashboard', 'finance-contributions', 'finance-transfers', 'finance-expense-new',
    'contributions', 'contributions-create', 'contributions-detail', 'contributions-edit',
    'disbursements', 'disbursements-create', 'disbursements-detail', 'disbursements-schedule',
    'public-ledger',
  ],
  [USER_ROLES.FIELD_WORKER]: [
    'field-dashboard', 'field-submissions', 'field-submit-activity', 'field-entry', 'field-id-pass',
    'public-ledger',
  ],
  [USER_ROLES.SUPERVISOR]: [
    'admin-dashboard', 'admin-employees', 'admin-programmes', 'admin-assignments',
    'finance-dashboard', 'field-dashboard', 'field-submissions',
    'admin-programmes-create', 'admin-programmes-edit',
    'public-ledger',
    'verifier-dashboard', 'verifier-centre',
    'supervisor-verification-queue',
  ],
  [USER_ROLES.PROGRAMME_MANAGER]: [
    'admin-dashboard', 'admin-programmes', 'admin-assignments',
    'finance-dashboard', 'field-dashboard',
    'admin-programmes-create', 'admin-programmes-edit',
    'public-ledger',
    'organisations', 'organisations-detail', 'organisations-edit', 'organisations-members',
    'programmes', 'programmes-create', 'programmes-detail', 'programmes-edit',
  ],
};

// Mock user data for each role (for demo purposes)
export const MOCK_USERS = {
  [USER_ROLES.NGO_ADMIN]: {
    id: 'EMP-042-001',
    name: 'Priya Nair',
    email: 'priya.nair@sahyadritrust.org.sim',
    role: USER_ROLES.NGO_ADMIN,
    roleLabel: 'NGO Administrator',
    employeeId: 'ASIP-NGO-042',
    organisation: 'Sahyadri Rural Trust',
    avatar: 'PN',
  },
  [USER_ROLES.FINANCE_OFFICER]: {
    id: 'EMP-042-008',
    name: 'Arjun Deshmukh',
    email: 'arjun.d@sahyadritrust.org.sim',
    role: USER_ROLES.FINANCE_OFFICER,
    roleLabel: 'Finance Officer',
    employeeId: 'ASIP-NGO-043',
    organisation: 'Sahyadri Rural Trust',
    avatar: 'AD',
  },
  [USER_ROLES.FIELD_WORKER]: {
    id: 'EMP-042-019',
    name: 'Vikram Patil',
    email: 'vikram.p@sahyadritrust.org.sim',
    role: USER_ROLES.FIELD_WORKER,
    roleLabel: 'Field Worker',
    employeeId: 'ASIP-NGO-044',
    organisation: 'Sahyadri Rural Trust',
    avatar: 'VP',
  },
  [USER_ROLES.SUPERVISOR]: {
    id: 'EMP-042-014',
    name: 'Meera Joshi',
    email: 'meera.j@sahyadritrust.org.sim',
    role: USER_ROLES.SUPERVISOR,
    roleLabel: 'Supervisor',
    employeeId: 'ASIP-NGO-045',
    organisation: 'Sahyadri Rural Trust',
    avatar: 'MJ',
  },
  [USER_ROLES.PROGRAMME_MANAGER]: {
    id: 'EMP-042-003',
    name: 'Anita Desai',
    email: 'anita.desai@sahyadritrust.org.sim',
    role: USER_ROLES.PROGRAMME_MANAGER,
    roleLabel: 'Programme Manager',
    employeeId: 'ASIP-NGO-046',
    organisation: 'Sahyadri Rural Trust',
    avatar: 'AD',
  },
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState(null);

  // Initialize auth on mount
  useEffect(() => {
    initAuth();
  }, []);

  const initAuth = useCallback(async () => {
    if (!authService.isAuthenticated()) {
      setLoading(false);
      return;
    }

    try {
      const response = await authService.getProfile();
      setUser(response.user || response);
      setLoading(false);
    } catch (err) {
      try {
        await authService.refreshToken();
        const response = await authService.getProfile();
        setUser(response.user || response);
      } catch {
        // Session could not be restored (expired/invalid token or backend unreachable).
        // Clear the invalid session without a hard navigation so the router manages
        // the redirect and can send the user back to the page they were on.
        apiClient.setAuthToken(null);
        localStorage.removeItem('refreshToken');
        setUser(null);
        setSelectedRole(null);
      } finally {
        setLoading(false);
      }
    }
  }, []);

  const login = useCallback(async (credentials, role) => {
    const response = await authService.login(credentials);
    const userData = response.user || MOCK_USERS[role];
    setUser(userData);
    setSelectedRole(role);
    return { ...response, user: userData, role };
  }, []);

  const setRole = useCallback((role) => {
    setSelectedRole(role);
    if (MOCK_USERS[role]) {
      setUser(MOCK_USERS[role]);
    }
  }, []);

  const register = useCallback(async (userData) => {
    return authService.register(userData);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setSelectedRole(null);
    window.location.href = routes.auth.login;
  }, []);

  const updateUser = useCallback((userData) => {
    setUser(prev => prev ? { ...prev, ...userData } : userData);
  }, []);

  const hasPermission = useCallback((routeName) => {
    if (!selectedRole) return false;
    const permissions = ROLE_PERMISSIONS[selectedRole] || [];
    return permissions.includes(routeName);
  }, [selectedRole]);

  const canAccess = useCallback((routeNames) => {
    if (!selectedRole) return false;
    const permissions = ROLE_PERMISSIONS[selectedRole] || [];
    return routeNames.some(name => permissions.includes(name));
  }, [selectedRole]);

  const isAdmin = selectedRole === USER_ROLES.NGO_ADMIN;
  const isFinance = selectedRole === USER_ROLES.FINANCE_OFFICER;
  const isField = selectedRole === USER_ROLES.FIELD_WORKER;

  const value = {
    user,
    loading,
    selectedRole,
    setSelectedRole: setRole,
    setUser,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateUser,
    refreshAuth: initAuth,
    hasPermission,
    canAccess,
    isAdmin,
    isFinance,
    isField,
    ROLE_PERMISSIONS,
    USER_ROLES,
    ROLE_DEFAULT_ROUTES,
    MOCK_USERS,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

// Alias for backward compatibility with pages that import useAuthContext
export const useAuthContext = useAuth;

export default AuthContext;

/*
PERMISSION CHANGES
==================
Expanded ROLE_PERMISSIONS in AuthContext.jsx so every route registered in
App.jsx (via ProtectedRoute requiredPermission) has a matching entry for the
appropriate role(s). Existing entries were preserved intact; only missing
permissions were added. ROLE_DEFAULT_ROUTES, hasPermission(), canAccess(),
isAdmin/isFinance/isField, MOCK_USERS, USER_ROLES, and the AuthProvider
structure are unchanged.

ngo_admin: 25 -> 67 (+42)
  + ledger-receipt, field-entry, field-id-pass, supervisor-verification-queue
  + organisations, organisations-create, organisations-detail, organisations-edit,
    organisations-members, organisations-settings
  + activities, activities-log
  + contributions, contributions-create, contributions-detail, contributions-edit
  + disbursements, disbursements-create, disbursements-detail, disbursements-schedule
  + documents, documents-upload, documents-detail, documents-edit
  + assignments, assignments-create, assignments-detail, assignments-edit
  + programmes, programmes-create, programmes-detail, programmes-edit
  + ledger, ledger-entries, ledger-detail, ledger-export
  + compliance, compliance-list, compliance-reports, compliance-audit
  + attestations, attestations-detail

finance_officer: 5 -> 13 (+8)
  + contributions, contributions-create, contributions-detail, contributions-edit
  + disbursements, disbursements-create, disbursements-detail, disbursements-schedule

field_worker: 4 -> 6 (+2)
  + field-entry, field-id-pass

supervisor: 13 -> 13 (unchanged)

programme_manager: 8 -> 16 (+8)
  + organisations, organisations-detail, organisations-edit, organisations-members
  + programmes, programmes-create, programmes-detail, programmes-edit
*/