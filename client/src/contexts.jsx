import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, restoreSession, setAccessToken, setSessionAvailable } from './api';

const AuthContext = createContext(null);
const ThemeContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restoreSession()
      .then((session) => setUser(session.user))
      .catch(() => setAccessToken(null))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    async signIn(credentials) {
      const session = await api('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }, false);
      setAccessToken(session.accessToken);
      setSessionAvailable(true);
      setUser(session.user);
      return session;
    },
    async signUp(details) {
      const session = await api('/auth/register', { method: 'POST', body: JSON.stringify(details) }, false);
      setAccessToken(session.accessToken);
      setSessionAvailable(true);
      setUser(session.user);
      return session;
    },
    async signOut() {
      try {
        await api('/auth/logout', { method: 'POST' }, false);
      } finally {
        setAccessToken(null);
        setSessionAvailable(false);
        setUser(null);
      }
    },
    updateUser(nextUser) {
      setUser(nextUser);
    }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => localStorage.getItem('sprintflow-theme') === 'dark');
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('sprintflow-theme', dark ? 'dark' : 'light');
  }, [dark]);
  const value = useMemo(() => ({ dark, toggleTheme: () => setDark((value) => !value) }), [dark]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export function useTheme() {
  return useContext(ThemeContext);
}
