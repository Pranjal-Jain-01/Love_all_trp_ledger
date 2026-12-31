import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ProtectedRoute - wraps routes that require authentication and/or a specific permission
// - requiredPermission: route name key from ROLE_PERMISSIONS (e.g. 'admin-documents')
// - If not authenticated -> redirects to /login, remembering the page so the user
//   can be sent back there after signing in (fixes reload dumping to home)
// - If authenticated but not authorized -> redirects to user's default role route
export function ProtectedRoute({ children, requiredPermission }) {
  const { isAuthenticated, loading, hasPermission, selectedRole, ROLE_DEFAULT_ROUTES } = useAuth();
  const location = useLocation();

  // While the session is being restored from cookies/storage on reload,
  // hold off redirecting so we don't kick an authenticated user to login
  // before initAuth finishes.
  if (loading) {
    return null;
  }

  // Not logged in at all
  if (!isAuthenticated) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }

  // Logged in but not authorised for this page
  if (requiredPermission && !hasPermission(requiredPermission)) {
    const defaultRoute = ROLE_DEFAULT_ROUTES[selectedRole] || '/';
    return <Navigate to={defaultRoute} replace />;
  }

  return children;
}

export default ProtectedRoute;
