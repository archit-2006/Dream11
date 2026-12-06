import { createContext, useContext, useEffect, useState } from 'react';
import {
  TOKEN_STORAGE_KEY,
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let mounted = true;
    async function restore() {
      try {
        const res = await fetchCurrentUser();
        if (mounted) setUser(res.user);
      } catch {
        try {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
        } catch {
          // ignore
        }
        if (mounted) {
          setToken('');
          setUser(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    restore();
    return () => {
      mounted = false;
    };
  }, [token]);

  async function login(credentials) {
    const data = await loginUser(credentials);
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    } catch {
      // ignore
    }
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(payload) {
    const data = await registerUser(payload);
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    } catch {
      // ignore
    }
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
    setToken('');
    setUser(null);
  }

  function refreshUser(updatedUser) {
    if (!updatedUser) return;
    setUser((prev) => ({ ...(prev || {}), ...updatedUser }));
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
