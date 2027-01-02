// AuthContext - Global authentication state management with role-based access
// Provides auth state, role, and methods to all components

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth/auth.service';
import { routes } from '../routes';
import { resolveFrontendRole } from '../utils/authRoles';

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
  [USER_ROLES.SUPERVISOR]: '/admin-dashboard',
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
    'field-dashboard', 'field-submissions', 'field-submit-activity',
    'public-ledger', 'public-traceability',
    'verifier-dashboard', 'verifier-centre',
  ],
  [USER_ROLES.FINANCE_OFFICER]: [
    'finance-dashboard', 'finance-contributions', 'finance-transfers', 'finance-expense-new',
    'public-ledger',
  ],
  [USER_ROLES.FIELD_WORKER]: [
    'field-dashboard', 'field-submissions', 'field-submit-activity',
    'public-ledger',
  ],
  [USER_ROLES.SUPERVISOR]: [
    'admin-dashboard', 'admin-employees', 'admin-programmes', 'admin-assignments',
    'finance-dashboard', 'field-dashboard', 'field-submissions',
    'admin-programmes-create', 'admin-programmes-edit',
    'public-ledger',
    'verifier-dashboard', 'verifier-centre',
  ],
  [USER_ROLES.PROGRAMME_MANAGER]: [
    'admin-dashboard', 'admin-programmes', 'admin-assignments',
    'finance-dashboard', 'field-dashboard',
    'admin-programmes-create', 'admin-programmes-edit',
    'public-ledger',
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
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState(null);

  const initAuth = useCallback(async () => {
    setLoading(true);
    const hasAccessToken = authService.isAuthenticated();
    const hasRefreshToken = Boolean(localStorage.getItem('refreshToken'));
    if (!hasAccessToken && !hasRefreshToken) {
      setUser(null);
      setSelectedRole(null);
      setLoading(false);
      return;
    }

    try {
      let response;
      if (hasAccessToken) {
        try {
          response = await authService.getProfile();
        } catch {
          await authService.refreshToken();
          response = await authService.getProfile();
        }
      } else {
        await authService.refreshToken();
        response = await authService.getProfile();
      }

      const userData = response.user || response;
      const resolvedRole = resolveFrontendRole(userData);
      if (!resolvedRole) {
        authService.clearLocalSession();
        setUser(null);
        setSelectedRole(null);
        return;
      }
      setUser(userData);
      setSelectedRole(resolvedRole);
    } catch {
      authService.clearLocalSession();
      setUser(null);
      setSelectedRole(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void initAuth();
  }, [initAuth]);

  useEffect(() => {
    const onSessionExpired = () => {
      setUser(null);
      setSelectedRole(null);
      setLoading(false);
      navigate(routes.auth.login, { replace: true });
    };
    window.addEventListener('loveall:session-expired', onSessionExpired);
    return () => window.removeEventListener('loveall:session-expired', onSessionExpired);
  }, [navigate]);

  const login = useCallback(async (credentials, role) => {
    const response = await authService.login(credentials);
    let userData = response.user || null;
    if (response.accessToken) {
      try {
        const profile = await authService.getProfile();
        userData = profile.user || profile;
      } catch (error) {
        authService.clearLocalSession();
        throw error;
      }
    }

    userData ||= MOCK_USERS[role] || null;
    const resolvedRole = resolveFrontendRole(userData) || (!response.accessToken ? role : null);
    if (response.accessToken && !resolvedRole) {
      authService.clearLocalSession();
      throw new Error('This account does not have a supported organisation workspace role.');
    }
    if (role && resolvedRole && role !== resolvedRole) {
      authService.clearLocalSession();
      setUser(null);
      setSelectedRole(null);
      return { ...response, user: userData, role: resolvedRole };
    }
    setUser(userData);
    setSelectedRole(resolvedRole);
    return { ...response, user: userData, role: resolvedRole };
  }, []);

  const loginNgo = useCallback(async (credentials, expectedRole = null) => {
    const response = await authService.loginNgo(credentials);
    let userData = response.user || null;
    try {
      const profile = await authService.getProfile();
      userData = profile.user || profile;
    } catch (error) {
      authService.clearLocalSession();
      throw error;
    }

    const resolvedRole = resolveFrontendRole(userData);
    if (!resolvedRole) {
      authService.clearLocalSession();
      throw new Error('This account does not have a supported organisation workspace role.');
    }
    if (expectedRole && resolvedRole !== expectedRole) {
      authService.clearLocalSession();
      setUser(null);
      setSelectedRole(null);
      return { ...response, user: userData, role: resolvedRole };
    }
    setUser(userData);
    setSelectedRole(resolvedRole);
    return { ...response, user: userData, role: resolvedRole };
  }, []);

  const register = useCallback(async (userData) => {
    return authService.register(userData);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setSelectedRole(null);
      navigate(routes.auth.login, { replace: true });
    }
  }, [navigate]);

  const updateUser = useCallback((userData) => {
    setUser(prev => prev ? { ...prev, ...userData } : null);
  }, []);

  const updateProfile = useCallback(async (data) => {
    const response = await authService.updateProfile(data);
    const userData = response.user || response;
    updateUser(userData);
    if (userData.role || userData.organisationRole) setSelectedRole(resolveFrontendRole(userData));
    return response;
  }, [updateUser]);

  const changePassword = useCallback((data) => authService.changePassword(data), []);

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
    isAuthenticated: !!user,
    login,
    loginNgo,
    register,
    logout,
    updateUser,
    updateProfile,
    changePassword,
    error: null,
    refreshAuth: initAuth,
    checkAuth: initAuth,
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
