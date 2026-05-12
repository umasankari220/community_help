import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [error, setError] = useState('');

  const clearSession = useCallback(() => {
    setUser(null);
  }, []);

  const bootstrap = useCallback(async () => {
    setIsBootstrapping(true);
    setError('');

    try {
      // Token validation: backend checks HttpOnly cookie
      const me = await apiRequest('/api/users/me');
      setUser(me?.data || null);
    } catch (e) {
      clearSession();
      if (e?.status !== 401) {
        setError(e?.message || 'Failed to verify session.');
      }
    } finally {
      setIsBootstrapping(false);
    }
  }, [clearSession]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = useCallback(async ({ email, password }) => {
    setError('');
    const res = await apiRequest('/api/auth/login', { method: 'POST', body: { email, password } });
    const nextUser = res?.user || res?.data?.user;

    setUser(nextUser || null);

    if (!nextUser) {
      // Ensure we always have user for role-based redirects.
      const me = await apiRequest('/api/users/me');
      setUser(me?.data || null);
    }

    return { user: nextUser || null };
  }, []);

  const register = useCallback(async ({ name, email, password, role, location }) => {
    setError('');
    const res = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: { name, email, password, role, location },
    });
    const nextUser = res?.user || res?.data?.user;
    setUser(nextUser || null);
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout');
    } catch (e) {}
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isBootstrapping,
      error,
      login,
      register,
      logout,
      bootstrap,
      clearSession,
      setError,
    }),
    [user, isBootstrapping, error, login, register, logout, bootstrap, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
