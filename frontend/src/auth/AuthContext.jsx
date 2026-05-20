import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';

const STORAGE_KEY = 'book-order-auth';
const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { token: null, user: null };
  } catch (error) {
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  const persistAuth = useCallback((nextAuth) => {
    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    persistAuth({ token: data.token, user: data.utente });
    return data.utente;
  }, [persistAuth]);

  const register = useCallback(async ({ name, email, password, role, waiterCode }) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: { name, email, password, role, waiterCode },
    });

    persistAuth({ token: data.token, user: data.utente });
    return data.utente;
  }, [persistAuth]);

  const logout = useCallback(() => {
    setAuth({ token: null, user: null });
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({
      token: auth.token,
      user: auth.user,
      isLoggedIn: Boolean(auth.token && auth.user),
      login,
      register,
      logout,
    }),
    [auth, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve essere usato dentro AuthProvider');
  }

  return context;
}
