import { createContext, useContext, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

interface User {
  id: string;
  name: string;
  email: string;
  token: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_STORAGE_KEY = 'dsa-tracker-auth';

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as User;
      setUser(parsed);
      setToken(parsed.token);
      axiosClient.defaults.headers.common.Authorization = `Bearer ${parsed.token}`;
    }
  }, []);

  const persistUser = (payload: User) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
    setUser(payload);
    setToken(payload.token);
    axiosClient.defaults.headers.common.Authorization = `Bearer ${payload.token}`;
  };

  const login = async (email: string, password: string) => {
    const { data } = await axiosClient.post('/api/auth/login', { email, password });
    persistUser(data);
  };

  const signup = async (name: string, email: string, password: string) => {
    const { data } = await axiosClient.post('/api/auth/signup', { name, email, password });
    persistUser(data);
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
    setToken(null);
    delete axiosClient.defaults.headers.common.Authorization;
  };

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
};
