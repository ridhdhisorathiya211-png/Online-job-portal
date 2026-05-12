import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { CheckBadgeIcon } from '@heroicons/react/24/outline';

function JobModeration() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingJobs();
  }, []);

  const fetchPendingJobs = async () => {
    try {
      const res = await axios.get('/api/admin/jobs/pending');
      setJobs(res.data);
    } catch (error) {
      toast.error('Failed to fetch pending jobs.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (jobId) => {
    try {
      await axios.patch(`/api/admin/jobs/${jobId}/approve`);
      setJobs((current) => current.filter((job) => job._id !== jobId));
      toast.success('Job approved successfully.');
    } catch (error) {
      toast.error('Failed to approve job.');
      console.error(error);
    }
  };

  const handleReject = async (jobId) => {
    try {
      await axios.patch(`/api/admin/jobs/${jobId}/reject`);
      setJobs((current) => current.filter((job) => job._id !== jobId));
      toast.success('Job rejected successfully.');
    } catch (error) {
      toast.error('Failed to reject job.');
      console.error(error);
    }
  };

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
            <h1 className="text-2xl font-bold text-white">No jobs pending moderation</h1>
            <p className="mt-3 text-sm leading-7 text-slate-400">New listings that need approval will appear here.</p>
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
              <CheckBadgeIcon className="h-4 w-4" />
              Moderation queue
            </span>
            <h1 className="section-heading mt-6">Approve or reject pending listings from one cleaner review queue.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              Pending jobs are now easier to scan, making moderation work faster and less error-prone.
            </p>
          </div>
        </section>

        <section className="surface-card-strong overflow-hidden">
          <div className="border-b border-white/10 bg-slate-900/60 px-6 py-5 sm:px-8">
            <h2 className="text-2xl font-bold text-white">Pending jobs</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  <th className="px-6 py-4 sm:px-8">Title</th>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Posted by</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-slate-900/60">
                {jobs.map((job) => (
                  <tr key={job._id} className="border-b border-slate-800/80 text-sm text-slate-400">
                    <td className="px-6 py-5 font-semibold text-slate-100 sm:px-8">{job.title}</td>
                    <td className="px-6 py-5">{job.company}</td>
                    <td className="px-6 py-5">{typeof job.location === 'object' ? job.location?.city || 'Remote' : job.location}</td>
                    <td className="px-6 py-5">{job.postedBy?.name || 'N/A'}</td>
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => handleApprove(job._id)}
                          className="rounded-full border border-emerald-700/50 bg-emerald-900/40 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:border-emerald-300 hover:bg-emerald-100"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(job._id)}
                          className="rounded-full border border-red-700/50 bg-red-900/40 px-3 py-2 text-xs font-semibold text-red-300 transition hover:border-red-300 hover:bg-red-100"
                        >
                          Reject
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

export default JobModeration;
