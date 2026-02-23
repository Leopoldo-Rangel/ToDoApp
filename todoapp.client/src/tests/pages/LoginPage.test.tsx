import { screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { LoginPage } from '../../features/auth/pages/LoginPage';
import { renderWithProviders } from '../utils/renderWithProviders';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return { ...actual, useNavigate: () => mockNavigate };
});

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders email, password fields and Sign In button', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByTestId('email-input')).toBeInTheDocument();
    expect(screen.getByTestId('password-input')).toBeInTheDocument();
    expect(screen.getByTestId('submit-btn')).toBeInTheDocument();
  });

  it('shows validation errors for empty submission', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);
    await user.click(screen.getByTestId('submit-btn'));
    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();
  });

  it('shows validation error for invalid email format', async () => {
    renderWithProviders(<LoginPage />);
    // fireEvent bypasses jsdom's native email constraint so Zod gets to validate
    fireEvent.change(screen.getByTestId('email-input'), { target: { value: 'not-an-email' } });
    fireEvent.change(screen.getByTestId('password-input'), { target: { value: 'password' } });
    fireEvent.submit(screen.getByTestId('submit-btn').closest('form')!);
    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();
  });

  it('calls login and navigates on success', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockResolvedValue(undefined);
    renderWithProviders(<LoginPage />, { auth: { login } });
    await user.type(screen.getByTestId('email-input'), 'user@example.com');
    await user.type(screen.getByTestId('password-input'), 'password123');
    await user.click(screen.getByTestId('submit-btn'));
    expect(login).toHaveBeenCalledWith('user@example.com', 'password123');
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('shows server error message on login failure', async () => {
    const user = userEvent.setup();
    const serverError = {
      response: { data: { errors: { Login: ['Invalid email or password.'] } } },
    };
    const login = vi.fn().mockRejectedValue(serverError);
    renderWithProviders(<LoginPage />, { auth: { login } });
    await user.type(screen.getByTestId('email-input'), 'user@example.com');
    await user.type(screen.getByTestId('password-input'), 'wrongpassword');
    await user.click(screen.getByTestId('submit-btn'));
    expect(await screen.findByTestId('error-message')).toHaveTextContent(
      /invalid email or password/i
    );
  });

  it('shows fallback error when server returns no message', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockRejectedValue(new Error('Network error'));
    renderWithProviders(<LoginPage />, { auth: { login } });
    await user.type(screen.getByTestId('email-input'), 'user@example.com');
    await user.type(screen.getByTestId('password-input'), 'password');
    await user.click(screen.getByTestId('submit-btn'));
    expect(await screen.findByTestId('error-message')).toHaveTextContent(
      /invalid email or password/i
    );
  });
});
