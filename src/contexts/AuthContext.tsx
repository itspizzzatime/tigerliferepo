"use client";

import type { ReactNode } from 'react';
import { createContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  authenticateUser,
  getAuthenticatedUser,
  logoutUser,
  registerUser,
} from '@/app/actions';

interface User {
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    getAuthenticatedUser()
      .then((authenticatedUser) => {
        if (active) setUser(authenticatedUser);
      })
      .catch((error) => {
        console.error('Could not restore the login session:', error);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const result = await authenticateUser(email, password);
    if (!result.success) throw new Error(result.error);
    setUser({ email: result.email });
    router.push('/premium');
  };

  const signup = async (email: string, password: string) => {
    const result = await registerUser(email, password);
    if (!result.success) throw new Error(result.error);
    setUser({ email: result.email });
    router.push('/premium');
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
    router.push('/login');
  };

  const value = {
    user,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
