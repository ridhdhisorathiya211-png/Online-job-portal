import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { ShieldExclamationIcon, UserGroupIcon } from '@heroicons/react/24/outline';

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/admin/users?role=jobseeker');
      setUsers(res.data);
    } catch (error) {
      toast.error('Failed to fetch job seekers.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this job seeker?')) return;

    try {
      await axios.delete(`/api/admin/users/${userId}`);
      setUsers((current) => current.filter((user) => user._id !== userId));
      toast.success('Job seeker deleted successfully.');
    } catch (error) {
      toast.error('Failed to delete job seeker.');
      console.error(error);
    }
  };

  const handleBlockToggle = async (userId, isActive) => {
    try {
      await axios.patch(`/api/admin/users/${userId}/status`, { isActive: !isActive });
      setUsers((current) =>
        current.map((user) => (user._id === userId ? { ...user, isActive: !isActive } : user))
      );
      toast.success(`Job seeker ${isActive ? 'blocked' : 'unblocked'} successfully.`);
    } catch (error) {
      toast.error('Failed to update job seeker status.');
      console.error(error);
    }
  };

  const handleFraudToggle = async (userId, isFraudulent) => {
    try {
      await axios.patch(`/api/admin/users/${userId}/fraud`, {
        isFraudulent: !isFraudulent,
        securityNote: !isFraudulent ? 'Flagged by admin for suspicious activity' : '',
      });

      setUsers((current) =>
        current.map((user) =>
          user._id === userId
            ? {
                ...user,
                isFraudulent: !isFraudulent,
                isActive: !isFraudulent ? false : user.isActive,
              }
            : user
        )
      );

      toast.success(`Fraud flag ${isFraudulent ? 'removed' : 'added'} successfully.`);
    } catch (error) {
      toast.error('Failed to update fraud status.');
      console.error(error);
    }
  };

  const blockedUsers = users.filter((user) => !user.isActive).length;
  const fraudUsers = users.filter((user) => user.isFraudulent).length;

  if (loading) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="surface-card-strong loading-pulse p-8">
            <div className="h-5 w-28 rounded-full bg-slate-700" />
            <div className="mt-6 h-12 w-1/2 rounded-full bg-slate-700" />
            <div className="mt-8 h-72 rounded-[28px] bg-slate-700" />
          </div>
        </div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="empty-state">
            <h1 className="text-2xl font-bold text-white">No job seekers found</h1>
            <p className="mt-3 text-sm leading-7 text-slate-400">Job seeker accounts will appear here when users register.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="content-shell space-y-8">
        <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-12 top-0 h-52 w-52 rounded-full bg-orange-200/70 blur-3xl" />
          <div className="absolute left-0 top-10 h-40 w-40 rounded-full bg-teal-200/60 blur-3xl" />

          <div className="relative z-10">
            <span className="hero-badge">
              <UserGroupIcon className="h-4 w-4" />
              User oversight
            </span>
            <h1 className="section-heading mt-6">Manage job seeker access with clearer risk and status signals.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              Blocking, fraud review, and account removal now sit inside a more readable moderation layout.
            </p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <article className="surface-card-strong p-5">
            <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Total job seekers</div>
            <div className="mt-2 text-4xl font-bold text-white">{users.length}</div>
          </article>
          <article className="surface-card-strong p-5">
            <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Blocked</div>
            <div className="mt-2 text-4xl font-bold text-white">{blockedUsers}</div>
          </article>
          <article className="surface-card-strong p-5">
            <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Fraud flagged</div>
            <div className="mt-2 text-4xl font-bold text-white">{fraudUsers}</div>
          </article>
        </section>

        <section className="surface-card-strong overflow-hidden">
          <div className="border-b border-white/10 bg-slate-900/60 px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-orange-900/40 p-3 text-orange-300">
                <ShieldExclamationIcon className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Job seeker accounts</h2>
                <p className="mt-1 text-sm text-slate-400">Review account access and suspicious activity from one table.</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  <th className="px-6 py-4 sm:px-8">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Fraud</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-slate-900/60">
                {users.map((user) => (
                  <tr key={user._id} className="border-b border-slate-800/80 text-sm text-slate-400">
                    <td className="px-6 py-5 font-semibold text-slate-100 sm:px-8">{user.name}</td>
                    <td className="px-6 py-5">{user.email}</td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold tracking-wide ${user.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                        {user.isActive ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold tracking-wide ${user.isFraudulent ? 'bg-rose-100 text-rose-800' : 'bg-slate-800 text-slate-300'}`}>
                        {user.isFraudulent ? 'Fraud User' : 'Clear'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => handleBlockToggle(user._id, user.isActive)}
                          className={`${user.isActive ? 'border-orange-200 bg-orange-900/40 text-orange-300 hover:border-orange-300 hover:bg-orange-100' : 'border-emerald-700/50 bg-emerald-900/40 text-emerald-300 hover:border-emerald-300 hover:bg-emerald-100'} rounded-full border px-3 py-2 text-xs font-semibold transition`}
                        >
                          {user.isActive ? 'Block' : 'Unblock'}
                        </button>
                        <button
                          onClick={() => handleFraudToggle(user._id, user.isFraudulent)}
                          className={`${user.isFraudulent ? 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-300 hover:bg-slate-700' : 'border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300 hover:bg-rose-100'} rounded-full border px-3 py-2 text-xs font-semibold transition`}
                        >
                          {user.isFraudulent ? 'Clear Fraud' : 'Flag Fraud'}
                        </button>
                        <button
                          onClick={() => handleDelete(user._id)}
                          className="rounded-full border border-red-700/50 bg-red-900/40 px-3 py-2 text-xs font-semibold text-red-300 transition hover:border-red-300 hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ManageUsers;
