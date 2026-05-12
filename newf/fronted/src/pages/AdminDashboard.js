import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  BriefcaseIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/admin/dashboard');
      setStats(res.data.data);
    } catch (err) {
      toast.error('Failed to load admin dashboard stats');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const topMetrics = [
    {
      label: 'Total applications',
      value: stats?.totalApplications || 0,
      icon: <UserGroupIcon className="h-6 w-6" />,
      tone: 'bg-teal-900/40 text-teal-300',
    },
    {
      label: 'Total hires',
      value: stats?.totalHires || 0,
      icon: <ShieldCheckIcon className="h-6 w-6" />,
      tone: 'bg-emerald-900/40 text-emerald-300',
    },
    {
      label: 'Active jobs',
      value: stats?.activeJobs || 0,
      icon: <BriefcaseIcon className="h-6 w-6" />,
      tone: 'bg-orange-900/40 text-orange-300',
    },
    {
      label: 'Security alerts',
      value: stats?.securityAlerts || 0,
      icon: <ExclamationTriangleIcon className="h-6 w-6" />,
      tone: 'bg-red-900/40 text-red-300',
    },
  ];

  if (loading) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="surface-card-strong loading-pulse p-8">
            <div className="h-5 w-32 rounded-full bg-slate-700" />
            <div className="mt-6 h-12 w-1/2 rounded-full bg-slate-700" />
            <div className="mt-8 grid gap-4 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={`admin-metric-${index}`} className="h-32 rounded-[24px] bg-slate-700" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="content-shell space-y-8">
        <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-10 top-0 h-52 w-52 rounded-full bg-orange-200/70 blur-3xl" />
          <div className="absolute left-0 top-8 h-36 w-36 rounded-full bg-teal-200/60 blur-3xl" />

          <div className="relative z-10">
            <span className="hero-badge">
              <ShieldCheckIcon className="h-4 w-4" />
              Admin control
            </span>
            <h1 className="section-heading mt-6">Monitor the platform with stronger structure and faster scanability.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              The admin panel now surfaces system activity, hiring outcomes, and integrity signals in a layout that is easier to audit at a glance.
            </p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {topMetrics.map((metric) => (
            <article key={metric.label} className="surface-card-strong p-5">
              <div className={`inline-flex rounded-2xl p-3 ${metric.tone}`}>{metric.icon}</div>
              <div className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">{metric.label}</div>
              <div className="mt-2 text-4xl font-bold text-white">{metric.value}</div>
            </article>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="surface-card-strong p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-white">Job monitoring</h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              Track how job inventory is changing and keep an eye on stale or problematic listings.
            </p>

            <div className="mt-6 space-y-3">
              <div className="rounded-[22px] bg-slate-900/60 px-5 py-4">
                <div className="text-sm font-semibold text-slate-400">Total jobs</div>
                <div className="mt-2 text-2xl font-bold text-white">{stats?.totalJobs || 0}</div>
              </div>
              <div className="rounded-[22px] bg-slate-900/60 px-5 py-4">
                <div className="text-sm font-semibold text-slate-400">Active jobs</div>
                <div className="mt-2 text-2xl font-bold text-white">{stats?.activeJobs || 0}</div>
              </div>
              <div className="rounded-[22px] bg-slate-900/60 px-5 py-4">
                <div className="text-sm font-semibold text-slate-400">Expired jobs</div>
                <div className="mt-2 text-2xl font-bold text-white">{stats?.expiredJobs || 0}</div>
              </div>
              <div className="rounded-[22px] bg-slate-900/60 px-5 py-4">
                <div className="text-sm font-semibold text-slate-400">Spam jobs</div>
                <div className="mt-2 text-2xl font-bold text-white">{stats?.spamJobs || 0}</div>
              </div>
            </div>
          </div>

          <div className="surface-card-strong p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-white">System integrity</h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              Keep moderation and risk indicators visible so unusual platform activity is harder to miss.
            </p>

            <div className="mt-6 space-y-3">
              <div className="rounded-[22px] bg-slate-900/60 px-5 py-4">
                <div className="text-sm font-semibold text-slate-400">Blocked users</div>
                <div className="mt-2 text-2xl font-bold text-white">{stats?.blockedUsers || 0}</div>
              </div>
              <div className="rounded-[22px] bg-slate-900/60 px-5 py-4">
                <div className="text-sm font-semibold text-slate-400">Fraud users</div>
                <div className="mt-2 text-2xl font-bold text-white">{stats?.fraudUsers || 0}</div>
              </div>
              <div className="rounded-[22px] bg-slate-900/60 px-5 py-4">
                <div className="text-sm font-semibold text-slate-400">Security alerts</div>
                <div className="mt-2 text-2xl font-bold text-white">{stats?.securityAlerts || 0}</div>
              </div>
              <div className="rounded-[22px] bg-slate-800 px-5 py-4 text-white">
                <div className="text-sm font-semibold text-slate-300">Integrity summary</div>
                <div className="mt-2 text-xl font-bold">
                  {stats?.fraudUsers || stats?.spamJobs || stats?.securityAlerts
                    ? 'Action recommended'
                    : 'No urgent issues surfaced'}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
