import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { authService } from '../services/auth/auth.service';

vi.mock('../services/auth/auth.service', () => ({
  authService: {
    isAuthenticated: vi.fn(),
    getProfile: vi.fn(),
    refreshToken: vi.fn(),
    clearLocalSession: vi.fn(),
    login: vi.fn(),
    loginNgo: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
    updateProfile: vi.fn(),
    changePassword: vi.fn(),
  },
}));

let container;
let root;

function LogoutButton() {
  const { logout } = useAuth();
  return <button onClick={logout}>Sign out</button>;
}

function renderApplication(initialPath = '/admin-dashboard') {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  act(() => {
    root.render(
      <MemoryRouter initialEntries={[initialPath]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>Login page</div>} />
            <Route
              path="/admin-dashboard"
              element={(
                <ProtectedRoute requiredPermission="admin-dashboard">
                  <div>
                    <h1>Admin dashboard</h1>
                    <Link to="/admin-programmes">View All programmes</Link>
                    <LogoutButton />
                  </div>
                </ProtectedRoute>
              )}
            />
            <Route
              path="/admin-programmes"
              element={(
                <ProtectedRoute requiredPermission="admin-programmes">
                  <h1>Admin programmes</h1>
                </ProtectedRoute>
              )}
            />
            <Route path="/finance-dashboard" element={<h1>Finance dashboard</h1>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );
  });
  return container;
}

const adminProfile = {
  user: {
    id: 'fake-admin-id',
    role: 'USER',
    organisationRole: 'ORG_ADMIN',
    organisationMembershipStatus: 'ACTIVE',
  },
};

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  authService.isAuthenticated.mockReturnValue(true);
  authService.getProfile.mockResolvedValue(adminProfile);
  authService.refreshToken.mockResolvedValue(true);
});

afterEach(() => {
  if (root) act(() => root.unmount());
  container?.remove();
  root = null;
  container = null;
});

describe('application authentication restoration and route permissions', () => {
  it('keeps authentication while navigating between protected pages', async () => {
    localStorage.setItem('authToken', 'fictional-access-token');
    renderApplication();

    await act(async () => {});
    expect(container.textContent).toContain('Admin dashboard');

    await act(async () => {
      container.querySelector('a').dispatchEvent(new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        button: 0,
      }));
    });
    expect(container.textContent).toContain('Admin programmes');
    expect(container.textContent).not.toContain('Login page');
  });

  it('restores the organisation role before allowing direct protected URL access after refresh', async () => {
    localStorage.setItem('authToken', 'fictional-access-token');
    renderApplication('/admin-programmes');

    await act(async () => {});
    expect(container.textContent).toContain('Admin programmes');
    expect(container.textContent).not.toContain('Login page');
  });

  it('refreshes an expired access token before restoring the profile and role', async () => {
    localStorage.setItem('authToken', 'expired-fictional-token');
    localStorage.setItem('refreshToken', 'fictional-refresh-token');
    authService.getProfile
      .mockRejectedValueOnce(new Error('Access token expired'))
      .mockResolvedValueOnce(adminProfile);
    renderApplication('/admin-programmes');

    await act(async () => {});
    expect(authService.refreshToken).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain('Admin programmes');
  });

  it('keeps a signed-in finance user out of an admin-only route', async () => {
    localStorage.setItem('authToken', 'fictional-finance-token');
    authService.getProfile.mockResolvedValue({
      user: { id: 'fake-finance-id', role: 'USER', organisationRole: 'FINANCE_OFFICER' },
    });
    renderApplication('/admin-programmes');

    await act(async () => {});
    expect(container.textContent).toContain('Finance dashboard');
    expect(container.textContent).not.toContain('Admin programmes');
    expect(container.textContent).not.toContain('Login page');
  });

  it('sends an unauthenticated direct protected URL to login after restoration completes', async () => {
    authService.isAuthenticated.mockReturnValue(false);
    renderApplication('/admin-programmes');

    await act(async () => {});
    expect(container.textContent).toContain('Login page');
  });

  it('does not treat an unassigned USER account as an NGO admin', async () => {
    localStorage.setItem('authToken', 'fictional-unassigned-user-token');
    authService.getProfile.mockResolvedValue({ user: { id: 'fake-user-id', role: 'USER' } });
    renderApplication('/admin-programmes');

    await act(async () => {});
    expect(container.textContent).toContain('Login page');
    expect(authService.clearLocalSession).toHaveBeenCalledTimes(1);
  });

  it('navigates to login when the API reports that the session expired', async () => {
    localStorage.setItem('authToken', 'fictional-access-token');
    renderApplication('/admin-dashboard');
    await act(async () => {});
    expect(container.textContent).toContain('Admin dashboard');

    await act(async () => {
      window.dispatchEvent(new CustomEvent('loveall:session-expired'));
    });
    expect(container.textContent).toContain('Login page');
  });

  it('clears the authenticated session on an intentional logout', async () => {
    localStorage.setItem('authToken', 'fictional-access-token');
    authService.logout.mockResolvedValue(undefined);
    renderApplication('/admin-dashboard');
    await act(async () => {});

    await act(async () => {
      container.querySelector('button').click();
    });

    expect(authService.logout).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain('Login page');
  });
});
