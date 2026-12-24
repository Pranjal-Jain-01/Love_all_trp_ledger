import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ProtectedRoute - wraps routes that require authentication and/or a specific permission
// - requiredPermission: route name key from ROLE_PERMISSIONS (e.g. 'admin-documents')
// - If not authenticated -> redirects to /login
// - If authenticated but not authorized -> redirects to user's default role route
export function ProtectedRoute({ children, requiredPermission }) {
  const { isAuthenticated, hasPermission, selectedRole, ROLE_DEFAULT_ROUTES } = useAuth();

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
