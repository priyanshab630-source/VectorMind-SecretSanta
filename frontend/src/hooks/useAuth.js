import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';

/**
 * Access authentication state and actions.
 * Must be used inside <AuthProvider>.
 */
export default function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }

  return context;
}
