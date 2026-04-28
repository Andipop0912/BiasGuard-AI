import { useState, useEffect, useCallback } from 'react';

const API_BASE = 'http://localhost:8000';

export interface User {
  email: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Restore session from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('bias_analyzer_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser) as User;
        setUser(parsed);
        setIsLoggedIn(true);
      } catch {
        localStorage.removeItem('bias_analyzer_user');
      }
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<{ status: string; message: string }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (data.status === 'success') {
        const userData: User = { email };
        setUser(userData);
        setIsLoggedIn(true);
        localStorage.setItem('bias_analyzer_user', JSON.stringify(userData));
      }
      return data;
    } catch {
      return { status: 'error', message: 'Network error — is the backend running?' };
    }
  }, []);

  const signup = useCallback(async (email: string, password: string): Promise<{ status: string; message: string }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (data.status === 'success') {
        const userData: User = { email };
        setUser(userData);
        setIsLoggedIn(true);
        localStorage.setItem('bias_analyzer_user', JSON.stringify(userData));
      }
      return data;
    } catch {
      return { status: 'error', message: 'Network error — is the backend running?' };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem('bias_analyzer_user');
  }, []);

  return { user, isLoggedIn, login, signup, logout };
}
