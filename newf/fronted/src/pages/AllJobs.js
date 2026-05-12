import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { BriefcaseIcon, NoSymbolIcon } from '@heroicons/react/24/outline';

function AllJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllJobs();
  }, []);

  const fetchAllJobs = async () => {
    try {
      const res = await axios.get('/api/admin/jobs');
      setJobs(res.data);
    } catch (error) {
      toast.error('Failed to fetch jobs.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Are you sure you want to remove this job posting?')) return;

    try {
      await axios.delete(`/api/admin/jobs/${jobId}`);
      setJobs((current) => current.filter((job) => job._id !== jobId));
      toast.success('Job deleted successfully.');
    } catch (error) {
      toast.error('Failed to delete job.');
      console.error(error);
    }
  };

  const handleEdit = (jobId) => {
    navigate(`/admin/jobs/edit/${jobId}`);
  };

  const handleStatusChange = async (jobId, status) => {
    try {
      await axios.patch(`/api/admin/jobs/${jobId}/status`, { status });
      setJobs((current) => current.map((job) => (job._id === jobId ? { ...job, status } : job)));
      toast.success(`Job marked as ${status}.`);
    } catch (error) {
      toast.error('Failed to update job status.');
      console.error(error);
    }
  };

  const handleSpamToggle = async (jobId, isSpam) => {
    try {
      await axios.patch(`/api/admin/jobs/${jobId}/spam`, {
        isSpam: !isSpam,
        moderationNote: !isSpam ? 'Flagged by admin as spam content' : '',
      });

      setJobs((current) =>
        current.map((job) =>
          job._id === jobId
            ? {
                ...job,
                isSpam: !isSpam,
                status: !isSpam ? 'closed' : job.status,
              }
            : job
        )
      );

      toast.success(`Spam flag ${isSpam ? 'removed' : 'added'} successfully.`);
    } catch (error) {
      toast.error('Failed to update spam status.');
      console.error(error);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    if (filter === 'active') {
      return job.status === 'active' && !job.isExpired;
    }
    if (filter === 'expired') {
      return Boolean(job.isExpired);
    }
    if (filter === 'spam') {
      return Boolean(job.isSpam);
    }
    return true;
  });

  const totalActiveJobs = jobs.filter((job) => job.status === 'active' && !job.isExpired).length;
  const totalExpiredJobs = jobs.filter((job) => job.isExpired).length;
  const totalSpamJobs = jobs.filter((job) => job.isSpam).length;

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

  if (jobs.length === 0) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="empty-state">
            <h1 className="text-2xl font-bold text-white">No jobs found</h1>
            <p className="mt-3 text-sm leading-7 text-slate-400">Platform job listings will appear here as employers post them.</p>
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
              <BriefcaseIcon className="h-4 w-4" />
              Job monitoring
            </span>
            <h1 className="section-heading mt-6">Review the full job inventory with clearer moderation controls.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              Active, expired, and spam-prone listings are easier to inspect now, with the high-risk actions grouped cleanly.
            </p>
          </div>
        </section>

        <section className="flex flex-wrap gap-3">
          <button onClick={() => setFilter('all')} className={`chip ${filter === 'all' ? 'chip-active' : ''}`}>All Jobs ({jobs.length})</button>
          <button onClick={() => setFilter('active')} className={`chip ${filter === 'active' ? 'chip-active' : ''}`}>Active ({totalActiveJobs})</button>
          <button onClick={() => setFilter('expired')} className={`chip ${filter === 'expired' ? 'chip-active' : ''}`}>Expired ({totalExpiredJobs})</button>
          <button onClick={() => setFilter('spam')} className={`chip ${filter === 'spam' ? 'chip-active' : ''}`}>Spam ({totalSpamJobs})</button>
        </section>

        <section className="surface-card-strong overflow-hidden">
          <div className="border-b border-white/10 bg-slate-900/60 px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-orange-900/40 p-3 text-orange-300">
                <NoSymbolIcon className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">All posted jobs</h2>
                <p className="mt-1 text-sm text-slate-400">Filtered view: {filter}</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  <th className="px-6 py-4 sm:px-8">Title</th>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Expiry</th>
                  <th className="px-6 py-4">Spam</th>
                  <th className="px-6 py-4">Posted by</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-slate-900/60">
                {filteredJobs.map((job) => (
                  <tr key={job._id} className="border-b border-slate-800/80 text-sm text-slate-400">
                    <td className="px-6 py-5 font-semibold text-slate-100 sm:px-8">{job.title}</td>
                    <td className="px-6 py-5">{job.company}</td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold tracking-wide ${
                        job.status === 'active' ? 'bg-emerald-100 text-emerald-800' : job.status === 'closed' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {job.status || 'draft'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold tracking-wide ${job.isExpired ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {job.isExpired ? 'Expired' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold tracking-wide ${job.isSpam ? 'bg-rose-100 text-rose-800' : 'bg-slate-800 text-slate-300'}`}>
                        {job.isSpam ? 'Spam Job' : 'Clear'}
                      </span>
                    </td>
                    <td className="px-6 py-5">{job.postedBy?.name || 'N/A'}</td>
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => handleEdit(job._id)} className="rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:border-amber-300 hover:bg-amber-100">
                          Edit
                        </button>
                        <button
                          onClick={() => handleStatusChange(job._id, job.status === 'active' ? 'closed' : 'active')}
                          className={`${job.status === 'active' ? 'border-orange-200 bg-orange-900/40 text-orange-300 hover:border-orange-300 hover:bg-orange-100' : 'border-emerald-700/50 bg-emerald-900/40 text-emerald-300 hover:border-emerald-300 hover:bg-emerald-100'} rounded-full border px-3 py-2 text-xs font-semibold transition`}
                        >
                          {job.status === 'active' ? 'Close' : 'Activate'}
                        </button>
                        <button
                          onClick={() => handleSpamToggle(job._id, job.isSpam)}
                          className={`${job.isSpam ? 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-300 hover:bg-slate-700' : 'border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300 hover:bg-rose-100'} rounded-full border px-3 py-2 text-xs font-semibold transition`}
                        >
                          {job.isSpam ? 'Clear Spam' : 'Mark Spam'}
                        </button>
                        <button onClick={() => handleDelete(job._id)} className="rounded-full border border-red-700/50 bg-red-900/40 px-3 py-2 text-xs font-semibold text-red-300 transition hover:border-red-300 hover:bg-red-100">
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

export default AllJobs;
