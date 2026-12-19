import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/auth';
import { tokenStore } from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      if (!tokenStore.get()) {
        setLoading(false);
        return;
      }
      try {
        const me = await authService.me();
        if (!cancelled) setUser(me);
      } catch (error) {
        console.warn('Session restore failed:', error.message);
        tokenStore.clear();
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    bootstrap();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    function onUnauthorized() {
      setUser(null);
      setAuthError('Your session expired. Please sign in again.');
    }
    window.addEventListener('santa:unauthorized', onUnauthorized);
    return () => window.removeEventListener('santa:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (credentials) => {
    const loggedIn = await authService.login(credentials);
    setUser(loggedIn);
    setAuthError('');
    return loggedIn;
  }, []);

  const register = useCallback(async (payload) => {
    const created = await authService.register(payload);
    setUser(created);
    setAuthError('');
    return created;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setAuthError('');
  }, []);

  const value = useMemo(
    () => ({ user, loading, authError, login, register, logout }),
    [user, loading, authError, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
