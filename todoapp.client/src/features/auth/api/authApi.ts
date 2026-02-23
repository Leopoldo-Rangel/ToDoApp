import apiClient from '../../../shared/api/apiClient';
import { meResponseSchema } from '../schemas/authSchemas';
import type { MeResponse } from '../schemas/authSchemas';

export type { MeResponse };

export const authApi = {
  register: (
    email: string,
    password: string,
    confirmPassword: string,
    firstName: string,
    middleName: string | undefined,
    lastName: string
  ) =>
    apiClient.post('/auth/register', {
      email,
      password,
      confirmPassword,
      firstName,
      middleName,
      lastName,
    }),

  login: (email: string, password: string, rememberMe = false) =>
    apiClient.post('/auth/login', { email, password, rememberMe }),

  logout: () => apiClient.post('/auth/logout'),

  me: async (): Promise<MeResponse> => {
    const res = await apiClient.get('/auth/me');
    return meResponseSchema.parse(res.data);
  },
};
