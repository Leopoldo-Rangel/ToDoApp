import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/useAuth';
import { loginSchema, type LoginFormValues } from '../schemas/authSchemas';
import { extractServerErrors } from '../../../shared/api/apiClient';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login(values.email, values.password);
      navigate('/');
    } catch (err) {
      setError('root', { message: extractServerErrors(err) ?? 'Invalid email or password.' });
    }
  };

  return (
    <div className="page-center px-4">
      <div className="card w-full max-w-sm p-8">
        <h1 className="text-2xl font-semibold text-slate-800 mb-6">Sign In</h1>

        {errors.root && (
          <p className="error-banner" data-testid="error-message">
            {errors.root.message}
          </p>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input
              id="email"
              {...register('email')}
              type="email"
              className="input"
              autoComplete="email"
              maxLength={254}
              data-testid="email-input"
            />
            {errors.email && <p className="field-error">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              id="password"
              {...register('password')}
              type="password"
              autoComplete="current-password"
              className="input"
              maxLength={100}
              data-testid="password-input"
            />
            {errors.password && <p className="field-error">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary-full"
            data-testid="submit-btn"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="form-footer">
          No account?{' '}
          <Link to="/register" className="text-slate-800 font-medium hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
