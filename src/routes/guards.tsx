import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store';
import { ROUTES } from './paths';
import { type ReactNode, useEffect } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
  redirectTo?: string;
}

export const ProtectedRoute = ({
  children,
  allowedRoles,
  redirectTo = ROUTES.AUTH.LOGIN,
}: ProtectedRouteProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, role, isLoading } = useAuthStore();

  // Listen for 401 unauthorized events from the Axios interceptor.
  // Using navigate() here (instead of window.location.href) prevents a full
  // page reload, which would re-run initialize() and re-authenticate from cookies.
  useEffect(() => {
    const handleUnauthorized = () => {
      navigate(redirectTo, { state: { from: location }, replace: true });
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [navigate, redirectTo, location]);

  // Show loading state while auth is being initialized
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Check role-based access
  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  return <>{children}</>;
};

interface GuestRouteProps {
  children: ReactNode;
  redirectTo?: string;
}

export const GuestRoute = ({
  children,
  redirectTo = ROUTES.CUSTOMER.DASHBOARD,
}: GuestRouteProps) => {
  const { isAuthenticated, isLoading } = useAuthStore();

  // Show loading state while auth is being initialized
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  // If authenticated, redirect away from auth pages
  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};

interface RoleBasedRouteProps {
  children: ReactNode;
  role: string;
  fallback?: ReactNode;
}

export const RoleBasedRoute = ({
  children,
  role: requiredRole,
  fallback = null,
}: RoleBasedRouteProps) => {
  const { role } = useAuthStore();

  if (role !== requiredRole) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
