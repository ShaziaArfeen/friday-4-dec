import { useEffect, useState } from 'react';

const BASE = import.meta.env.VITE_API_URL || '';

export const api = async (url, opts = {}) => {
  const token = localStorage.getItem('token');
  const r = await fetch(BASE + url, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  const data = await r.json();
  if (!r.ok) {
    if (r.status === 401 && token) { localStorage.removeItem('token'); window.dispatchEvent(new Event('auth')); }
    throw new Error(data.error || 'Something went wrong');
  }
  return data;
};

export const money = (n) => 'Rs ' + n.toLocaleString('en-PK');

export function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

export function useAuth() {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  useEffect(() => {
    const sync = () => setToken(localStorage.getItem('token'));
    window.addEventListener('auth', sync);
    return () => window.removeEventListener('auth', sync);
  }, []);
  const login = async (email, password) => {
    const d = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    localStorage.setItem('token', d.token);
    window.dispatchEvent(new Event('auth'));
  };
  const logout = () => { localStorage.removeItem('token'); window.dispatchEvent(new Event('auth')); };
  return { isLoggedIn: !!token, login, logout };
}
