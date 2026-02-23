import { Link } from 'react-router-dom';

import { useAuth } from '../../features/auth/context/useAuth';

function fullName(user: { firstName: string; middleName?: string; lastName: string }) {
  return [user.firstName, user.middleName, user.lastName].filter(Boolean).join(' ');
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-4">
        <div className="max-w-2xl mx-auto h-14 flex items-center justify-between">
          <Link to="/" className="text-sm font-semibold text-slate-800 tracking-tight">
            ToDoApp
          </Link>
          <div className="flex items-center gap-4">
            {user && <span className="text-sm text-slate-600 font-medium">{fullName(user)}</span>}
            <button onClick={logout} className="btn-ghost">
              Sign Out
            </button>
          </div>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}
