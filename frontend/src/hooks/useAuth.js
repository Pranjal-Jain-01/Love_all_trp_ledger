// Backward-compatible hook path. AuthContext owns the single application
// authentication lifecycle so callers do not create separate restore state.
import { useState, useCallback } from 'react';
import { useAuth as useSharedAuth } from '../context/AuthContext';

export function useAuth() {
  const auth = useSharedAuth();
  const [error, setError] = useState(null);

  const login = useCallback(async (credentials) => {
    setError(null);
    try {
      return await auth.login(credentials);
    } catch (loginError) {
      setError(loginError.message);
      throw loginError;
    }
  }, [auth.login]);

  const register = useCallback(async (userData) => {
    setError(null);
    try {
      return await auth.register(userData);
    } catch (registerError) {
      setError(registerError.message);
      throw registerError;
    }
  }, [auth.register]);

  const updateProfile = useCallback(async (data) => {
    setError(null);
    try {
      return await auth.updateProfile(data);
    } catch (profileError) {
      setError(profileError.message);
      throw profileError;
    }
  }, [auth.updateProfile]);

  const changePassword = useCallback(async (data) => {
    setError(null);
    try {
      return await auth.changePassword(data);
    } catch (passwordError) {
      setError(passwordError.message);
      throw passwordError;
    }
  }, [auth.changePassword]);

  return {
    ...auth,
    error,
    login,
    register,
    updateProfile,
    changePassword,
    checkAuth: auth.refreshAuth,
  };
}

export default useAuth;
