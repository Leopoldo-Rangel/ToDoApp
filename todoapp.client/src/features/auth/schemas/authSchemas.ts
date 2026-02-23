import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(100, 'Password must be 100 characters or fewer')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Password must contain at least one digit')
  .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character');

export const loginSchema = z.object({
  email: z.email('Enter a valid email address').max(254, 'Email must be 254 characters or fewer'),
  password: z
    .string()
    .min(1, 'Password is required')
    .max(100, 'Password must be 100 characters or fewer'),
});

export const registerSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required').max(50, 'Max 50 characters'),
    middleName: z.string().max(50, 'Max 50 characters').optional().or(z.literal('')),
    lastName: z.string().min(1, 'Last name is required').max(50, 'Max 50 characters'),
    email: z.email('Enter a valid email address').max(254, 'Email must be 254 characters or fewer'),
    password: passwordSchema,
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password')
      .max(100, 'Password must be 100 characters or fewer'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const meResponseSchema = z.object({
  id: z.number(),
  email: z.email().max(254),
  userName: z.string().max(256),
  firstName: z.string().max(50),
  middleName: z.string().max(50).optional(),
  lastName: z.string().max(50),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type MeResponse = z.infer<typeof meResponseSchema>;
