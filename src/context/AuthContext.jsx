import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const value = localStorage.getItem('digital_shadow_user');
    return value ? JSON.parse(value) : null;
  } catch {
    localStorage.removeItem('digital_shadow_user');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('digital_shadow_token'));
  const [user, setUser] = useState(readStoredUser);
  const [isReady, setIsReady] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem('digital_shadow_token');
    localStorage.removeItem('digital_shadow_refresh_token');
    localStorage.removeItem('digital_shadow_user');
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback((nextToken, nextUser, nextRefreshToken) => {
    localStorage.setItem('digital_shadow_token', nextToken);
    localStorage.setItem('digital_shadow_user', JSON.stringify(nextUser));
    localStorage.setItem('digital_shadow_refresh_token', nextRefreshToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(async () => {
    if (loggingOut) return false;
    setLoggingOut(true);
    const refreshToken = localStorage.getItem('digital_shadow_refresh_token');
    try {
      if (refreshToken) await authService.logout(refreshToken);
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      clearSession();
      setLoggingOut(false);
    }
    return true;
  }, [clearSession, loggingOut]);

  const refreshUser = useCallback(async () => {
    const { data } = await authService.me();
    localStorage.setItem('digital_shadow_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  useEffect(() => {
    let active = true;
    setIsReady(false);

    if (!token) {
      setIsReady(true);
      return () => { active = false; };
    }

    refreshUser()
      .catch(() => {
        if (active) clearSession();
      })
      .finally(() => {
        if (active) setIsReady(true);
      });

    return () => { active = false; };
  }, [token, clearSession, refreshUser]);

  const value = useMemo(
    () => ({ token, user, isReady, loggingOut, login, logout, refreshUser }),
    [token, user, isReady, loggingOut, login, logout, refreshUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
