import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { BuildingOffice2Icon, CheckBadgeIcon } from '@heroicons/react/24/outline';

function ManageEmployers() {
  const [employers, setEmployers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployers();
  }, []);

  const fetchEmployers = async () => {
    try {
      const res = await axios.get('/api/admin/employers');
      setEmployers(res.data);
    } catch (error) {
      toast.error('Failed to fetch employers.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (employerId) => {
    if (!window.confirm('Are you sure you want to remove this employer?')) return;

    try {
      await axios.delete(`/api/admin/employers/${employerId}`);
      setEmployers((current) => current.filter((emp) => emp._id !== employerId));
      toast.success('Employer removed successfully.');
    } catch (error) {
      toast.error('Failed to remove employer.');
      console.error(error);
    }
  };

  const handleApprove = async (employerId) => {
    try {
      await axios.patch(`/api/admin/employers/${employerId}/verify`, { verified: true });
      setEmployers((current) =>
        current.map((emp) => (emp._id === employerId ? { ...emp, verified: true } : emp))
      );
      toast.success('Employer approved successfully.');
    } catch (error) {
      toast.error('Failed to approve employer.');
      console.error(error);
    }
  };

  const verifiedEmployers = employers.filter((emp) => emp.verified).length;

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

  if (employers.length === 0) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="empty-state">
            <h1 className="text-2xl font-bold text-white">No employers found</h1>
            <p className="mt-3 text-sm leading-7 text-slate-400">Employer accounts will appear here as they register.</p>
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
              <BuildingOffice2Icon className="h-4 w-4" />
              Employer oversight
            </span>
            <h1 className="section-heading mt-6">Verify employers with a clearer trust and approval view.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              Approval state, company identity, and account actions now sit in a more readable admin review surface.
            </p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <article className="surface-card-strong p-5">
            <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Total employers</div>
            <div className="mt-2 text-4xl font-bold text-white">{employers.length}</div>
          </article>
          <article className="surface-card-strong p-5">
            <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Verified</div>
            <div className="mt-2 text-4xl font-bold text-white">{verifiedEmployers}</div>
          </article>
        </section>

        <section className="surface-card-strong overflow-hidden">
          <div className="border-b border-white/10 bg-slate-900/60 px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-teal-900/40 p-3 text-teal-300">
                <CheckBadgeIcon className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Employer accounts</h2>
                <p className="mt-1 text-sm text-slate-400">Approve trustworthy organizations and remove unwanted accounts.</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  <th className="px-6 py-4 sm:px-8">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Approval</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-slate-900/60">
                {employers.map((emp) => (
                  <tr key={emp._id} className="border-b border-slate-800/80 text-sm text-slate-400">
                    <td className="px-6 py-5 font-semibold text-slate-100 sm:px-8">{emp.name}</td>
                    <td className="px-6 py-5">{emp.email}</td>
                    <td className="px-6 py-5">{emp.company || 'N/A'}</td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold tracking-wide ${emp.verified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {emp.verified ? 'Approved' : 'Pending Approval'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-2">
                        {!emp.verified && (
                          <button
                            onClick={() => handleApprove(emp._id)}
                            className="rounded-full border border-emerald-700/50 bg-emerald-900/40 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:border-emerald-300 hover:bg-emerald-100"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(emp._id)}
                          className="rounded-full border border-red-700/50 bg-red-900/40 px-3 py-2 text-xs font-semibold text-red-300 transition hover:border-red-300 hover:bg-red-100"
                        >
                          Remove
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

export default ManageEmployers;
