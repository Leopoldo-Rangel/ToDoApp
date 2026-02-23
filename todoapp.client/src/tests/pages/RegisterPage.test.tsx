import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RegisterPage } from '../../features/auth/pages/RegisterPage';
import { renderWithProviders } from '../utils/renderWithProviders';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return { ...actual, useNavigate: () => mockNavigate };
});

const VALID_PASSWORD = 'Password1!';

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all required fields', () => {
    renderWithProviders(<RegisterPage />);
    expect(screen.getByTestId('firstName-input')).toBeInTheDocument();
    expect(screen.getByTestId('lastName-input')).toBeInTheDocument();
    expect(screen.getByTestId('email-input')).toBeInTheDocument();
    expect(screen.getByTestId('password-input')).toBeInTheDocument();
    expect(screen.getByTestId('confirmPassword-input')).toBeInTheDocument();
    expect(screen.getByTestId('submit-btn')).toBeInTheDocument();
  });

  it('shows required field errors on empty submit', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);
    await user.click(screen.getByTestId('submit-btn'));
    expect(await screen.findByText(/first name is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/last name is required/i)).toBeInTheDocument();
  });

  it('shows password mismatch error', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);
    await user.type(screen.getByTestId('firstName-input'), 'Jane');
    await user.type(screen.getByTestId('lastName-input'), 'Doe');
    await user.type(screen.getByTestId('email-input'), 'jane@example.com');
    await user.type(screen.getByTestId('password-input'), VALID_PASSWORD);
    await user.type(screen.getByTestId('confirmPassword-input'), 'DifferentPass1!');
    await user.click(screen.getByTestId('submit-btn'));
    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
  });

  it('calls register and navigates on success', async () => {
    const user = userEvent.setup();
    const register = vi.fn().mockResolvedValue(undefined);
    renderWithProviders(<RegisterPage />, { auth: { register } });
    await user.type(screen.getByTestId('firstName-input'), 'Jane');
    await user.type(screen.getByTestId('lastName-input'), 'Doe');
    await user.type(screen.getByTestId('email-input'), 'jane@example.com');
    await user.type(screen.getByTestId('password-input'), VALID_PASSWORD);
    await user.type(screen.getByTestId('confirmPassword-input'), VALID_PASSWORD);
    await user.click(screen.getByTestId('submit-btn'));
    expect(register).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('shows server error message on registration failure', async () => {
    const user = userEvent.setup();
    const serverError = {
      response: {
        data: {
          errors: {
            Registration: ['Unable to create account. Please check your details and try again.'],
          },
        },
      },
    };
    const register = vi.fn().mockRejectedValue(serverError);
    renderWithProviders(<RegisterPage />, { auth: { register } });
    await user.type(screen.getByTestId('firstName-input'), 'Jane');
    await user.type(screen.getByTestId('lastName-input'), 'Doe');
    await user.type(screen.getByTestId('email-input'), 'jane@example.com');
    await user.type(screen.getByTestId('password-input'), VALID_PASSWORD);
    await user.type(screen.getByTestId('confirmPassword-input'), VALID_PASSWORD);
    await user.click(screen.getByTestId('submit-btn'));
    expect(await screen.findByTestId('error-message')).toHaveTextContent(
      /unable to create account/i
    );
  });
});
