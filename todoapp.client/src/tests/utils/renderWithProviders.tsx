import { render, type RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import { AuthContext, type AuthContextValue } from '../../features/auth/context/AuthContextTypes';
import type { MeResponse } from '../../features/auth/api/authApi';

export const mockUser: MeResponse = {
  id: 1,
  email: 'test@example.com',
  userName: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
};

export const mockAuthContext: AuthContextValue = {
  user: mockUser,
  loading: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
};

function makeQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

interface WrapperOptions extends RenderOptions {
  auth?: Partial<AuthContextValue>;
  initialRoute?: string;
}

export function renderWithProviders(
  ui: React.ReactElement,
  { auth, initialRoute = '/', ...options }: WrapperOptions = {}
) {
  const queryClient = makeQueryClient();
  const authValue = { ...mockAuthContext, ...auth };

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={authValue}>
          <MemoryRouter initialEntries={[initialRoute]}>{children}</MemoryRouter>
        </AuthContext.Provider>
      </QueryClientProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}
