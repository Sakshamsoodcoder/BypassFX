import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../services/api';

const AuthContext = createContext(null);

/**
 * Holds the cached session (non-sensitive user info) and keeps it in sync with
 * the API client. Mirrors CE-2 behaviour: logout or an expired token sends the
 * user to the login page.
 */
export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [session, setSession] = useState(() => (api.isLoggedIn() ? api.getSession() : null));

  useEffect(() => {
    return api.onSessionChange((reason) => {
      setSession(api.isLoggedIn() ? api.getSession() : null);
      if (reason === 'logout' || reason === 'unauthorized') navigate('/login');
    });
  }, [navigate]);

  const logout = useCallback(() => api.auth.logout(), []);

  return (
    <AuthContext.Provider value={{ session, isLoggedIn: !!session, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
