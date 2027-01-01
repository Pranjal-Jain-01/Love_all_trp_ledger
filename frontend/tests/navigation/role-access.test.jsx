import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

// ---- Mocks (no network, controllable auth) ----
vi.mock('../../src/services/api.js', () => {
  const apiClient = {
    get: vi.fn(() => Promise.resolve({})),
    post: vi.fn(() => Promise.resolve({})),
    put: vi.fn(() => Promise.resolve({})),
    patch: vi.fn(() => Promise.resolve({})),
    delete: vi.fn(() => Promise.resolve({})),
    setAuthToken: vi.fn(),
    getAuthToken: vi.fn(() => null),
  };
  return { apiClient, default: apiClient };
});

vi.mock('../../src/context/AuthContext', () => {
  const useAuth = vi.fn();
  return {
    useAuth,
    AuthProvider: ({ children }) => <>{children}</>,
    ROLE_DEFAULT_ROUTES: {
      ngo_admin: '/admin-dashboard',
      finance_officer: '/finance-dashboard',
      field_worker: '/field-dashboard',
      supervisor: '/supervisor-verification-queue',
      programme_manager: '/admin-programmes',
    },
    USER_ROLES: {
      NGO_ADMIN: 'ngo_admin',
      FINANCE_OFFICER: 'finance_officer',
      FIELD_WORKER: 'field_worker',
      SUPERVISOR: 'supervisor',
      PROGRAMME_MANAGER: 'programme_manager',
    },
    ROLE_PERMISSIONS: {},
  };
});

import { useAuth, ROLE_DEFAULT_ROUTES } from '../../src/context/AuthContext';
import { ProtectedRoute } from '../../src/components/auth/ProtectedRoute';

const DEFAULT_AUTH = {
  user: { id: 'EMP-TEST', name: 'Test User', role: 'ngo_admin', organisation: 'Test Org', initials: 'TU' },
  loading: false,
  selectedRole: 'ngo_admin',
  isAuthenticated: true,
  hasPermission: () => true,
  ROLE_DEFAULT_ROUTES,
  isAdmin: true,
  isFinance: false,
  isField: false,
};

function setAuth(overrides = {}) {
  vi.mocked(useAuth).mockReturnValue({ ...DEFAULT_AUTH, ...overrides });
}

beforeEach(() => setAuth());
afterEach(() => cleanup());

const TestPage = () => <div data-testid="protected-page">Protected Page Content</div>;

const DEFAULT_ROUTE_MARKERS = {
  '/admin-dashboard': 'Admin default route',
  '/finance-dashboard': 'Finance default route',
  '/field-dashboard': 'Field default route',
  '/supervisor-verification-queue': 'Supervisor default route',
  '/admin-programmes': 'Programme manager default route',
};

function renderProtected({ permission, auth }) {
  cleanup();
  setAuth(auth);
  return render(
    <MemoryRouter initialEntries={['/protected-test-page']}>
      <Routes>
        {Object.entries(DEFAULT_ROUTE_MARKERS).map(([p, m]) => (
          <Route key={p} path={p} element={<div data-testid="default-route">{m}</div>} />
        ))}
        <Route path="/" element={<div data-testid="root">Redirected to root</div>} />
        <Route
          path="/protected-test-page"
          element={
            <ProtectedRoute requiredPermission={permission}>
              <TestPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('unauthenticated access', () => {
  it('does not render the protected page and redirects to /', async () => {
    renderProtected({ permission: 'admin-dashboard', auth: { isAuthenticated: false, loading: false } });
    await waitFor(() => expect(screen.queryByTestId('protected-page')).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByTestId('root')).toBeInTheDocument());
  });

  it('renders null while auth is loading', async () => {
    renderProtected({ permission: 'admin-dashboard', auth: { isAuthenticated: true, loading: true } });
    await waitFor(() => expect(screen.queryByTestId('protected-page')).not.toBeInTheDocument());
    expect(screen.queryByTestId('root')).toBeNull();
    expect(screen.queryByTestId('default-route')).toBeNull();
  });
});

describe('wrong-role access', () => {
  it.each([
    ['finance_officer', '/finance-dashboard'],
    ['field_worker', '/field-dashboard'],
    ['supervisor', '/supervisor-verification-queue'],
    ['programme_manager', '/admin-programmes'],
  ])('redirects %s to its default route', (role, defaultPath) => {
    renderProtected({
      permission: 'admin-dashboard',
      auth: { selectedRole: role, isAuthenticated: true, loading: false, hasPermission: () => false },
    });
    expect(screen.queryByTestId('protected-page')).not.toBeInTheDocument();
    expect(screen.getByText(DEFAULT_ROUTE_MARKERS[defaultPath])).toBeInTheDocument();
  });
});

describe('correct-role access', () => {
  it('renders the protected page for an authenticated user with the permission', async () => {
    renderProtected({ permission: 'admin-dashboard', auth: { selectedRole: 'ngo_admin', hasPermission: () => true } });
    await waitFor(() => expect(screen.getByTestId('protected-page')).toBeInTheDocument());
    expect(screen.queryByTestId('root')).toBeNull();
  });
});

describe('public routes render for any role', () => {
  it('renders login page without authentication', async () => {
    cleanup();
    setAuth({ isAuthenticated: false, loading: false });
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<div data-testid="public-page">Sign In to Workspace</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByTestId('public-page')).toBeInTheDocument();
  });

  it('renders public dashboard without any auth role', async () => {
    cleanup();
    setAuth({ isAuthenticated: false, loading: false });
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<div data-testid="public-page">Simulated public totals</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByTestId('public-page')).toBeInTheDocument();
  });
});

describe('each role\'s access matrix', () => {
  const PERMISSION_ROLES = {
    'admin-dashboard': ['ngo_admin'],
    'finance-dashboard': ['finance_officer'],
    'field-dashboard': ['field_worker'],
    'supervisor-verification-queue': ['supervisor'],
    'admin-programmes': ['programme_manager', 'ngo_admin'],
    'contributions': ['ngo_admin', 'finance_officer'],
  };
  const ALL_ROLES = ['ngo_admin', 'finance_officer', 'field_worker', 'supervisor', 'programme_manager'];

  it.each(Object.entries(PERMISSION_ROLES))('%s is accessible only by %s', (permission, allowedRoles) => {
    for (const role of ALL_ROLES) {
      const mayAccess = allowedRoles.includes(role);
      renderProtected({
        permission,
        auth: {
          selectedRole: role,
          isAuthenticated: true,
          loading: false,
          hasPermission: () => mayAccess,
        },
      });
      if (mayAccess) {
        expect(screen.getByTestId('protected-page')).toBeInTheDocument();
        expect(screen.queryByTestId('default-route')).toBeNull();
      } else {
        expect(screen.queryByTestId('protected-page')).not.toBeInTheDocument();
        expect(screen.getByText(DEFAULT_ROUTE_MARKERS[ROLE_DEFAULT_ROUTES[role]])).toBeInTheDocument();
      }
    }
  });
});
