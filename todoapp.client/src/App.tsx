import { Navigate, Route, Routes } from 'react-router-dom';

import { useAuth } from './features/auth/context/useAuth';
import { LoginPage } from './features/auth/pages/LoginPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { LogoutPage } from './features/auth/pages/LogoutPage';
import { TodosPage } from './features/todos/pages/TodosPage';
import { Layout } from './shared/components/Layout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="page-center">
        <span className="text-sm text-slate-400">Loading...</span>
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/logout" element={<LogoutPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout>
              <TodosPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
