import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { authApi } from '../api/authApi';
import type { MeResponse } from '../api/authApi';
import { resetCsrfToken } from '../../../shared/api/apiClient';

import { AuthContext } from './AuthContextTypes';

const ME_QUERY_KEY = ['auth', 'me'] as const;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: user = null, isLoading: loading } = useQuery<MeResponse | null>({
    queryKey: ME_QUERY_KEY,
    queryFn: () => authApi.me().catch(() => null),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const login = useCallback(
    async (email: string, password: string) => {
      await authApi.login(email, password);
      resetCsrfToken();
      await queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
    },
    [queryClient]
  );

  const register = useCallback(
    async (
      email: string,
      password: string,
      confirmPassword: string,
      firstName: string,
      middleName: string | undefined,
      lastName: string
    ) => {
      await authApi.register(email, password, confirmPassword, firstName, middleName, lastName);
      await login(email, password);
    },
    [login]
  );

  const logout = useCallback(() => {
    navigate('/logout');
  }, [navigate]);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
