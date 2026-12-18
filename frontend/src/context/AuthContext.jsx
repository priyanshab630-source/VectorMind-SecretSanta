
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import * as authService from '../services/auth.js';
import { tokenStore } from '../services/api.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));
  const [authError, setAuthError] = useState('');

  // Prevent older asynchronous requests from changing newer auth state.
  const sessionVersion = useRef(0);

  // Restore the user's session when the application starts.
  useEffect(() => {
    let cancelled = false;
    const currentVersion = sessionVersion.current;

    async function bootstrap() {
      if (!tokenStore.get()) {
        setLoading(false);
        return;
      }

      try {
        const currentUser = await authService.me();

        if (
          !cancelled &&
          sessionVersion.current === currentVersion
        ) {
          setUser(currentUser);
        }
      } catch (error) {
        console.warn('Could not restore session:', error.message);

        if (
          !cancelled &&
          sessionVersion.current === currentVersion
        ) {
          tokenStore.clear();
          setUser(null);
        }
      } finally {
        if (
          !cancelled &&
          sessionVersion.current === currentVersion
        ) {
          setLoading(false);
        }
      }
    }

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  // Handle expired or invalid JWTs globally.
  useEffect(() => {
    function handleUnauthorized() {
      sessionVersion.current += 1;

      tokenStore.clear();
      setUser(null);
      setLoading(false);
      setAuthError('Your session expired. Please log in again.');
    }

    window.addEventListener('ss:unauthorized', handleUnauthorized);

    return () => {
      window.removeEventListener('ss:unauthorized', handleUnauthorized);
    };
  }, []);

  // Login.
  const login = useCallback(async ({ email, password }) => {
    const requestVersion = ++sessionVersion.current;

    setLoading(true);
    setAuthError('');

    try {
      const loggedInUser = await authService.login({
        email,
        password,
      });

      if (sessionVersion.current !== requestVersion) {
        return null;
      }

      setUser(loggedInUser);
      return loggedInUser;
    } finally {
      if (sessionVersion.current === requestVersion) {
        setLoading(false);
      }
    }
  }, []);

  // Registration.
  const register = useCallback(async ({ name, email, password }) => {
    const requestVersion = ++sessionVersion.current;

    setLoading(true);
    setAuthError('');

    try {
      const newUser = await authService.register({
        name,
        email,
        password,
      });

      if (sessionVersion.current !== requestVersion) {
        return null;
      }

      setUser(newUser);
      return newUser;
    } finally {
      if (sessionVersion.current === requestVersion) {
        setLoading(false);
      }
    }
  }, []);

  // Logout.
  const logout = useCallback(async () => {
    ++sessionVersion.current;

    try {
      await authService.logout();
    } finally {
      tokenStore.clear();
      setUser(null);
      setAuthError('');
      setLoading(false);
    }
  }, []);

  // Refresh the current user's profile.
  const refreshUser = useCallback(async () => {
    const requestVersion = sessionVersion.current;

    const currentUser = await authService.me();

    if (sessionVersion.current === requestVersion) {
      setUser(currentUser);
    }

    return currentUser;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      login,
      register,
      logout,
      refreshUser,
    }),
    [
      user,
      loading,
      authError,
      login,
      register,
      logout,
      refreshUser,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
