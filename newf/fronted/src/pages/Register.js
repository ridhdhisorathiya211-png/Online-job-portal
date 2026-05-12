import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import AuthShell, { authHighlights } from '../components/Layout/AuthShell';

function Register() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      role: 'jobseeker',
    },
  });
  const { register: registerAccount } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const selectedRole = watch('role');

  const onSubmit = async (data) => {
    setLoading(true);

    try {
      await registerAccount({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        skills: data.skills,
        experience: data.experience,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="New account"
      title="Create a polished workspace for your hiring or job search."
      description="Choose your role, complete the essentials, and start with a dashboard that matches the work you need to do."
      panelTitle="Onboarding with clearer intent"
      panelDescription="We grouped the registration flow so the form feels lighter, while still collecting the role-specific details your app already supports."
      highlights={authHighlights}
      footer={
        <div className="space-y-3 text-sm text-slate-400">
          <p>
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-teal-300 transition hover:text-teal-800">
              Sign in here
            </Link>
          </p>
          <p>
            Admin already set up?{' '}
            <Link to="/admin-login" className="font-semibold text-slate-100 transition hover:text-orange-600">
              Use admin login
            </Link>
          </p>
        </div>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="field-shell sm:col-span-2">
            <label className="field-label" htmlFor="register-name">
              Full name
            </label>
            <div className="relative">
              <input
                {...register('name', { required: 'Name is required' })}
                id="register-name"
                placeholder="Your full name"
                className="px-4 py-3 pl-12"
              />
              <UserIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            </div>
            {errors.name && <p className="text-sm font-medium text-red-600">{errors.name.message}</p>}
          </div>

          <div className="field-shell">
            <label className="field-label" htmlFor="register-email">
              Email
            </label>
            <input
              {...register('email', { required: 'Email is required' })}
              id="register-email"
              type="email"
              placeholder="you@example.com"
              className="px-4 py-3"
            />
            {errors.email && <p className="text-sm font-medium text-red-600">{errors.email.message}</p>}
          </div>

          <div className="field-shell">
            <label className="field-label" htmlFor="register-role">
              Account type
            </label>
            <select
              {...register('role', { required: true })}
              id="register-role"
              className="px-4 py-3"
            >
              <option value="jobseeker">Job Seeker</option>
              <option value="employer">Employer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        <div className="field-shell">
          <label className="field-label" htmlFor="register-password">
            Password
          </label>
          <div className="relative">
            <input
              {...register('password', { required: 'Password is required' })}
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Choose a secure password"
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

        {selectedRole === 'jobseeker' && (
          <div className="grid gap-5 rounded-[28px] border border-white/10 bg-slate-900/60 p-5 sm:grid-cols-2">
            <div className="field-shell">
              <label className="field-label" htmlFor="register-skills">
                Skills
              </label>
              <textarea
                {...register('skills')}
                id="register-skills"
                placeholder="React, Node.js, SQL, communication"
                className="min-h-[132px] px-4 py-3"
              />
              <p className="field-hint">Comma-separated skills help fill your profile faster.</p>
            </div>

            <div className="field-shell">
              <label className="field-label" htmlFor="register-experience">
                Experience summary
              </label>
              <textarea
                {...register('experience')}
                id="register-experience"
                placeholder="Briefly describe experience, strengths, or the kind of roles you want."
                className="min-h-[132px] px-4 py-3"
              />
              <p className="field-hint">Keep it short. You can refine your profile later.</p>
            </div>
          </div>
        )}

        <button type="submit" disabled={loading} className="primary-btn w-full">
          {loading ? 'Creating your account...' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}

export default Register;
