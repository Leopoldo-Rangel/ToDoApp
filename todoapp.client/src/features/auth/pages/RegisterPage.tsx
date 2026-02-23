import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/useAuth';
import { registerSchema, type RegisterFormValues } from '../schemas/authSchemas';
import { extractServerErrors } from '../../../shared/api/apiClient';

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await registerUser(
        values.email,
        values.password,
        values.confirmPassword,
        values.firstName,
        values.middleName || undefined,
        values.lastName
      );
      navigate('/');
    } catch (err) {
      setError('root', { message: extractServerErrors(err) ?? 'Registration failed.' });
    }
  };

  return (
    <div className="page-center px-4">
      <div className="card w-full max-w-sm p-8">
        <h1 className="text-2xl font-semibold text-slate-800 mb-6">Create Account</h1>

        {errors.root && (
          <p className="error-banner" data-testid="error-message">
            {errors.root.message}
          </p>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="firstName" className="form-label">
              First Name
            </label>
            <input
              id="firstName"
              {...register('firstName')}
              className="input"
              autoComplete="given-name"
              maxLength={50}
              data-testid="firstName-input"
            />
            {errors.firstName && <p className="field-error">{errors.firstName.message}</p>}
          </div>

          <div>
            <label htmlFor="middleName" className="form-label">
              Middle Name (optional)
            </label>
            <input
              id="middleName"
              {...register('middleName')}
              className="input"
              autoComplete="additional-name"
              maxLength={50}
              data-testid="middleName-input"
            />
            {errors.middleName && <p className="field-error">{errors.middleName.message}</p>}
          </div>

          <div>
            <label htmlFor="lastName" className="form-label">
              Last Name
            </label>
            <input
              id="lastName"
              {...register('lastName')}
              className="input"
              autoComplete="family-name"
              maxLength={50}
              data-testid="lastName-input"
            />
            {errors.lastName && <p className="field-error">{errors.lastName.message}</p>}
          </div>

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
              className="input"
              autoComplete="new-password"
              maxLength={100}
              data-testid="password-input"
            />
            {errors.password && <p className="field-error">{errors.password.message}</p>}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="form-label">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              {...register('confirmPassword')}
              type="password"
              className="input"
              autoComplete="new-password"
              maxLength={100}
              data-testid="confirmPassword-input"
            />
            {errors.confirmPassword && (
              <p className="field-error">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary-full"
            data-testid="submit-btn"
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="form-footer">
          Already have an account?{' '}
          <Link to="/login" className="text-slate-800 font-medium hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
