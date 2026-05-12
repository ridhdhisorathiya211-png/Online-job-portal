import React, { useState } from 'react';
import { LockClosedIcon, ShieldCheckIcon, UserIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import AuthShell, { authHighlights } from '../components/Layout/AuthShell';

function AdminLogin() {
  const { login } = useAuth();
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setCredentials((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await login(credentials.email, credentials.password, { requiredRole: 'admin' });
    } catch (error) {
      console.error('Admin login failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Admin access"
      title="Enter the control layer with a clearer, more trustworthy interface."
      description="This sign-in route stays focused on administrative access and protects the role boundary already enforced in your auth logic."
      panelTitle="A dedicated admin entry point"
      panelDescription="Separating admin access reduces confusion, makes intent explicit, and keeps the overall experience cleaner for everyone else."
      highlights={authHighlights}
    >
      <form onSubmit={handleSubmit} className="grid gap-5">
        <div className="rounded-[26px] border border-orange-100 bg-orange-900/40/90 p-4 text-sm font-medium text-orange-300">
          Use an administrator account only. Non-admin credentials will be rejected and left outside the admin route.
        </div>

        <div className="field-shell">
          <label className="field-label" htmlFor="admin-email">
            Admin email
          </label>
          <div className="relative">
            <input
              id="admin-email"
              type="email"
              name="email"
              value={credentials.email}
              onChange={handleChange}
              placeholder="admin@company.com"
              className="px-4 py-3 pl-12"
              required
            />
            <UserIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        <div className="field-shell">
          <label className="field-label" htmlFor="admin-password">
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              type="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="px-4 py-3 pl-12"
              required
            />
            <LockClosedIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        <button type="submit" disabled={loading} className="primary-btn w-full">
          <ShieldCheckIcon className="h-5 w-5" />
          {loading ? 'Authorizing...' : 'Enter admin panel'}
        </button>
      </form>
    </AuthShell>
  );
}

export default AdminLogin;
