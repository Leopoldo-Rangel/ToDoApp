import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { authApi } from '../api/authApi';
import { resetCsrfToken } from '../../../shared/api/apiClient';
import { queryClient } from '../../../shared/api/queryClient';

export function LogoutPage() {
  const navigate = useNavigate();

  useEffect(() => {
    authApi.logout().catch(() => {}); // fire-and-forget — session may already be gone (401 case)
    resetCsrfToken();
    queryClient.clear();
    navigate('/login', { replace: true });
  }, [navigate]);

  return (
    <div className="page-center">
      <span className="text-sm text-slate-400">Signing out…</span>
    </div>
  );
}
