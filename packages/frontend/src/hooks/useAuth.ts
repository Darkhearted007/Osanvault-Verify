'use client';

import { useCallback } from 'react';
import { useAuthStore } from '@/store';
import api from '@/lib/api';
import { API_ROUTES } from '@/lib/constants';

export function useAuth() {
  const { user, isAuthenticated, setUser, logout } = useAuthStore();

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post<{
      user: {
        id: string;
        email: string;
        name: string;
        role: string;
        walletAddress?: string;
        organization?: string;
        isVerified: boolean;
      };
      access_token: string;
      refresh_token: string;
    }>(API_ROUTES.AUTH.LOGIN, { email, password });

    localStorage.setItem('access_token', response.access_token);
    localStorage.setItem('refresh_token', response.refresh_token);
    setUser(response.user);
    return response.user;
  }, [setUser]);

  const register = useCallback(async (data: {
    email: string;
    password: string;
    name: string;
    role?: string;
    phone?: string;
  }) => {
    const response = await api.post<{
      user: {
        id: string;
        email: string;
        name: string;
        role: string;
      };
      access_token: string;
      refresh_token: string;
    }>(API_ROUTES.AUTH.REGISTER, data);

    localStorage.setItem('access_token', response.access_token);
    localStorage.setItem('refresh_token', response.refresh_token);
    setUser(response.user);
    return response.user;
  }, [setUser]);

  return { user, isAuthenticated, login, register, logout };
}