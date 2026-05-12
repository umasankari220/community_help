import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Splash from '../pages/Splash';

export default function ProtectedRoute({ roles }) {
  const { isBootstrapping, isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (isBootstrapping) return <Splash />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles?.length && user?.role && !roles.includes(user.role)) {
    // If role doesn't match, send them to their most likely landing.
    const fallback =
      user.role === 'admin' ? '/admin' : user.role === 'provider' ? '/provider' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}

