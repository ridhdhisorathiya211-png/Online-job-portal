import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { EyeIcon, EyeSlashIcon, LockClosedIcon, UserIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import AuthShell, { authHighlights } from '../components/Layout/AuthShell';

function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data) => {
    setIsLoading(true);

    try {
      await login(data.email, data.password);
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Log in and pick up right where your search left off."
      description="Your saved roles, applications, and hiring activity stay organized in one place, without the clutter."
      panelTitle="A more focused sign-in flow"
      panelDescription="We tightened the hierarchy, spacing, and guidance so getting into the app feels faster and calmer."
      highlights={authHighlights}
      footer={
        <div className="space-y-3 text-sm text-slate-400">
          <p>
            Need an account?{' '}
            <Link to="/register" className="font-semibold text-teal-300 transition hover:text-teal-800">
              Create one here
            </Link>
          </p>
          <p>
            Admin access?{' '}
            <Link to="/admin-login" className="font-semibold text-slate-100 transition hover:text-orange-600">
              Use the admin login
            </Link>
          </p>
        </div>
      }
    >
      <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)}>
        <div className="field-shell">
          <label className="field-label" htmlFor="login-email">
            Email address
          </label>
          <div className="relative">
            <input
              {...register('email', {
                required: 'Email is required',
              })}
              id="login-email"
              type="email"
              placeholder="you@example.com"
              className="px-4 py-3 pl-12"
            />
            <UserIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          </div>
          {errors.email && <p className="text-sm font-medium text-red-600">{errors.email.message}</p>}
        </div>

        <div className="field-shell">
          <label className="field-label" htmlFor="login-password">
            Password
          </label>
          <div className="relative">
            <input
              {...register('password', {
                required: 'Password is required',
              })}
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              className="px-4 py-3 pl-12 pr-12"
            />
            <LockClosedIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
            </button>
          </div>
          {errors.password && <p className="text-sm font-medium text-red-600">{errors.password.message}</p>}
        </div>

        <div className="rounded-[24px] border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-400">
          After login, you will be redirected to the dashboard that matches your role automatically.
        </div>

        <button type="submit" disabled={isLoading} className="primary-btn w-full">
          {isLoading ? 'Signing you in...' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  );
}

export default Login;
