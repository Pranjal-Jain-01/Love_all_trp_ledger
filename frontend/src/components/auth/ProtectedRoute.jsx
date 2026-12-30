import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ProtectedRoute - wraps routes that require authentication and/or a specific permission
// - requiredPermission: route name key from ROLE_PERMISSIONS (e.g. 'admin-documents')
// - If not authenticated -> redirects to /login
// - If authenticated but not authorized -> redirects to user's default role route
export function ProtectedRoute({ children, requiredPermission }) {
  const { isAuthenticated, loading, hasPermission, selectedRole, ROLE_DEFAULT_ROUTES } = useAuth();

  // While the session is being restored from cookies/storage on reload,
  // hold off redirecting so we don't kick an authenticated user to login
  // before initAuth finishes.
  if (loading) {
    return null;
  }

  // Not logged in at all
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Logged in but not authorised for this page
  if (requiredPermission && !hasPermission(requiredPermission)) {
    const defaultRoute = ROLE_DEFAULT_ROUTES[selectedRole] || '/';
    return <Navigate to={defaultRoute} replace />;
  }

  return children;
}

export default ProtectedRoute;
