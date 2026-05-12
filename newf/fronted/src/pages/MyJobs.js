import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BriefcaseIcon, PencilSquareIcon, TrashIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { deleteJob, getMyPostedJobs } from '../api/api';
import { formatJobLocation, formatJobSalary, getJobDescriptionPreview } from '../utils/jobDisplay';

function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const hasFetchedRef = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await getMyPostedJobs();
      setJobs(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch jobs.', { toastId: 'employer-manage-jobs-fetch' });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;

    try {
      await deleteJob(jobId);
      setJobs((currentJobs) => currentJobs.filter((job) => job._id !== jobId));
      toast.success('Job deleted successfully.');
    } catch (error) {
      toast.error('Failed to delete job.');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="surface-card-strong loading-pulse p-8">
            <div className="h-5 w-24 rounded-full bg-slate-700" />
            <div className="mt-6 h-12 w-1/2 rounded-full bg-slate-700" />
            <div className="mt-8 h-72 rounded-[28px] bg-slate-700" />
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
              Job management
            </span>
            <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <h1 className="section-heading">Manage posted roles without the old clutter.</h1>
                <p className="section-copy mt-5 text-base sm:text-lg">
                  Review your active listings, spot applicant volume faster, and jump into edits or candidate review from one cleaner board.
                </p>
              </div>
              <button onClick={() => navigate('/employer/post-job')} className="primary-btn">
                Post new job
              </button>
            </div>
          </div>
        </section>

        {jobs.length === 0 ? (
          <div className="empty-state">
            <h2 className="text-2xl font-bold text-white">You have not posted any jobs yet</h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">Create your first opening to start receiving applicants.</p>
            <button onClick={() => navigate('/employer/post-job')} className="primary-btn mt-6">
              Post job
            </button>
          </div>
        ) : (
          <section className="grid gap-5">
            {jobs.map((job) => (
              <article key={job._id} className="surface-card-strong lift-card p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap gap-2">
                      <span className="soft-badge">{job.category || 'Open role'}</span>
                      <span className="soft-badge">{formatJobLocation(job.location)}</span>
                      <span className="soft-badge">{formatJobSalary(job.salary)}</span>
                    </div>
                    <h2 className="mt-4 text-2xl font-bold text-white">{job.title}</h2>
                    <p className="mt-2 text-sm font-medium text-slate-400">{job.company}</p>
                    <p className="mt-4 text-sm leading-7 text-slate-400">{getJobDescriptionPreview(job.description, 220)}</p>
                    <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium text-slate-400">
                      <span>{job.applicants?.length || 0} applicants</span>
                      <span>{job.views || 0} views</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 lg:max-w-[280px] lg:justify-end">
                    <button onClick={() => navigate(`/employer/jobs/${job._id}/applicants`)} className="secondary-btn">
                      <UserGroupIcon className="h-5 w-5" />
                      Applicants
                    </button>
                    <button onClick={() => navigate(`/employer/edit-job/${job._id}`)} className="ghost-btn">
                      <PencilSquareIcon className="h-5 w-5" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(job._id)}
                      className="ghost-btn border-red-700/50 text-red-600 hover:border-red-300 hover:bg-red-900/40 hover:text-red-300"
                    >
                      <TrashIcon className="h-5 w-5" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

export default MyJobs;
