import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken, clearToken } from './api.js';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [ready, setReady] = useState(!getToken());

  useEffect(() => {
    if (!getToken()) return;
    api('/admin/me')
      .then((d) => setAdmin(d.admin))
      .catch(() => clearToken())
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    const onUnauth = () => setAdmin(null);
    window.addEventListener('por-unauthorized', onUnauth);
    return () => window.removeEventListener('por-unauthorized', onUnauth);
  }, []);

  const login = useCallback(async (email, password) => {
    const d = await api('/admin/login', { method: 'POST', body: { email, password } });
    setToken(d.token);
    setAdmin(d.admin);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setAdmin(null);
  }, []);

  return <AuthCtx.Provider value={{ admin, ready, login, logout }}>{children}</AuthCtx.Provider>;
}
