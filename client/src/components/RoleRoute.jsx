import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function RoleRoute({ children, allowedRoles = [] }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const defaultRoute =
      user.role === 'super_admin'
        ? '/super-admin-dashboard'
        : '/dashboard';

    return <Navigate to={defaultRoute} replace />;
  }

  return children;
}

export default RoleRoute;