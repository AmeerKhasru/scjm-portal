import { createContext, useContext, useState, type ReactNode } from 'react';
import api from '../api/axios';

export interface StaffUser {
  id: string;
  full_name: string;
  email: string;
  role: 'ADMIN' | 'MODERATOR';
  designation_bn?: string;
  designation_en?: string;
}

interface AuthContextType {
  user: StaffUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isStaff: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('scjm_token'));
  const [user, setUser] = useState<StaffUser | null>(() => {
    const saved = localStorage.getItem('scjm_user');
    return saved ? (JSON.parse(saved) as StaffUser) : null;
  });

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: jwtToken, user: userData } = res.data.data;

    localStorage.setItem('scjm_token', jwtToken);
    localStorage.setItem('scjm_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('scjm_token');
    localStorage.removeItem('scjm_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isStaff: Boolean(token && user),
        isAdmin: user?.role === 'ADMIN',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}