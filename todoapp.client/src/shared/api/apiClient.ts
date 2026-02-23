import axios from 'axios';
import { toast } from 'react-toastify';

const apiClient = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// Validation error shape from API
interface ValidationError {
  identifier: string;
  errorMessage: string;
}

// Attach CSRF token to mutating requests
let csrfToken: string | null = null;

async function ensureCsrf() {
  if (!csrfToken) {
    const { data } = await apiClient.get<{ token: string }>('/auth/csrf');
    csrfToken = data.token;
  }
}

export function resetCsrfToken() {
  csrfToken = null;
}

apiClient.interceptors.request.use(async (config) => {
  const method = config.method?.toUpperCase();
  if (method && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
    await ensureCsrf();
    config.headers['X-XSRF-TOKEN'] = csrfToken;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    if (status === 401 && !['/login', '/logout'].includes(window.location.pathname)) {
      window.location.href = '/logout';
      return Promise.reject(error);
    }

    if (status === 403) {
      resetCsrfToken();
    }

    // Show validation errors as toasts; log all other API errors
    if (
      data &&
      typeof data === 'object' &&
      Array.isArray((data as Record<string, unknown>).errors)
    ) {
      const errors = (data as { errors: ValidationError[] }).errors;
      errors.forEach((e) => toast.error(e.errorMessage));
    } else {
      console.error(error);
    }

    return Promise.reject(error);
  }
);

export default apiClient;

export function extractServerErrors(error: unknown): string | null {
  const data = (error as { response?: { data?: unknown } })?.response?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;

  const errors = (data as Record<string, unknown>).errors;
  if (!errors || typeof errors !== 'object' || Array.isArray(errors)) return null;

  const messages = Object.values(errors as Record<string, unknown>)
    .flatMap((value) => (Array.isArray(value) ? value : []))
    .filter((value): value is string => typeof value === 'string' && value.length > 0);

  return messages.length > 0 ? messages.join(' ') : null;
}
