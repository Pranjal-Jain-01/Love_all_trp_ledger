import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ProtectedRoute - wraps routes that require authentication and/or a specific permission
// - requiredPermission: route name key from ROLE_PERMISSIONS (e.g. 'admin-documents')
// - If not authenticated -> redirects to /login
// - If authenticated but not authorized -> redirects to user's default role route
export function ProtectedRoute({ children, requiredPermission }) {
  const { isAuthenticated, loading, hasPermission, selectedRole, ROLE_DEFAULT_ROUTES } = useAuth();

  // A browser refresh or native same-origin link causes AuthProvider to
  // restore the profile asynchronously. Do not redirect during that window.
  if (loading) {
    return <div role="status" aria-live="polite">Restoring your session…</div>;
  }

  // Not logged in at all
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but not authorised for this page
  if (requiredPermission && !hasPermission(requiredPermission)) {
    const defaultRoute = ROLE_DEFAULT_ROUTES[selectedRole] || '/login';
    return <Navigate to={defaultRoute} replace />;
  }

  return children;
}

export default ProtectedRoute;
