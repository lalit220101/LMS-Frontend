import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store';
import { ROUTES } from './paths';
import type { ReactNode } from 'react';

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
  const { isAuthenticated, role, isLoading } = useAuthStore();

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
