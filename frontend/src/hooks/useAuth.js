// useAuth Hook - Frontend authentication hook
// Mirrors backend/middleware/auth.middleware.js

import { useState, useEffect, useCallback } from 'react';
import { authService } from '../services/auth/auth.service';
import { routes } from '../routes';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = useCallback(async () => {
    if (!authService.isAuthenticated()) {
      setLoading(false);
      return;
    }

    try {
      const profile = await authService.getProfile();
      setUser(profile.user || profile);
    } catch (err) {
      // Token might be expired, try refresh
      try {
        await authService.refreshToken();
        const profile = await authService.getProfile();
        setUser(profile.user || profile);
      } catch {
        authService.logout();
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (credentials) => {
    setError(null);
    try {
      const response = await authService.login(credentials);
      setUser(response.user);
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const register = useCallback(async (userData) => {
    setError(null);
    try {
      const response = await authService.register(userData);
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    window.location.href = routes.auth.login;
  }, []);

  const updateProfile = useCallback(async (data) => {
    setError(null);
    try {
      const response = await authService.updateProfile(data);
      setUser(response.user);
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const changePassword = useCallback(async (data) => {
    setError(null);
    try {
      return await authService.changePassword(data);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  return {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    checkAuth,
  };
}

export default useAuth;