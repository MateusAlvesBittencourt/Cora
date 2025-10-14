import React, { createContext, useState, useContext, useEffect, useMemo, useCallback } from 'react';
import type { ReactNode } from 'react';
import authService from '../services/authService';
import type { LoginDto } from '../types/auth';

interface AuthContextType {
  isAuthenticated: boolean;
  userType: string | null;
  loading: boolean;
  login: (credentials: LoginDto) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [userType, setUserType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const type = authService.getCurrentUserType();
    if (type) {
      setUserType(type);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (credentials: LoginDto) => {
    try {
        const response = await authService.loginAndStore(credentials);
        setUserType(response.userType);
    } catch (error) {
        throw error;
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUserType(null);
  }, []);

  const value = useMemo(() => ({
    isAuthenticated: !!userType,
    userType,
    loading,
    login,
    logout,
  }), [userType, loading, login, logout]);

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <AuthContext.Provider value={value}>
        {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
