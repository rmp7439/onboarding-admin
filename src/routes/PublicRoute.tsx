import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">Loading...</div>;
  }

  if (isAuthenticated) {
    const from = location.state?.from?.pathname || '/dashboard';
    const search = location.state?.from?.search || '';
    return <Navigate to={`${from}${search}`} replace />;
  }

  return <Outlet />;
}