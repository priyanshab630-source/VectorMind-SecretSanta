import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import Loader from './Loader.jsx';

/**
 * Protects routes that require authentication.
 *
 * Supports:
 * 1. Layout routes using <Outlet />
 * 2. Direct wrapping using children
 *
 * Backend APIs must independently verify authentication
 * and authorization.
 */
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader fullPage label="Checking your session..." />;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return children || <Outlet />;
}
