import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, clearStoredToken, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await authApi.me();
      setUser(data.user);
      setPreferences(data.preferences);
    } catch {
      clearStoredToken();
      setUser(null);
      setPreferences(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    setStoredToken(data.token, credentials.rememberMe);
    setUser(data.user);
    setPreferences(data.preferences);
    return data;
  };

  const register = async (form) => {
    const data = await authApi.register(form);
    setStoredToken(data.token, true);
    setUser(data.user);
    setPreferences(data.preferences);
    return data;
  };

  const logout = () => {
    clearStoredToken();
    setUser(null);
    setPreferences(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        preferences,
        setPreferences,
        loading,
        login,
        register,
        logout,
        refreshUser: loadSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
