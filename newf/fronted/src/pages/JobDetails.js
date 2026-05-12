import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  ArrowLeftIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  CurrencyRupeeIcon,
  MapPinIcon,
  SparklesIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import {
  formatJobLocation,
  formatJobSalary,
  formatPostedDate,
  getJobSkills,
} from '../utils/jobDisplay';

function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await axios.get(`/api/jobs/${id}`);
        setJob(res.data.job);
      } catch (err) {
        toast.error('Failed to load job');
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const deleteJob = async () => {
    if (!window.confirm('Delete this job posting? This action cannot be undone.')) return;

    try {
      await axios.delete(`/api/jobs/${id}`);
      toast.success('Job deleted');
      navigate('/jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="surface-card-strong loading-pulse p-8">
            <div className="h-5 w-28 rounded-full bg-slate-700" />
            <div className="mt-6 h-12 w-2/3 rounded-full bg-slate-700" />
            <div className="mt-4 h-5 w-1/3 rounded-full bg-slate-700" />
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="h-28 rounded-[24px] bg-slate-700" />
              <div className="h-28 rounded-[24px] bg-slate-700" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="empty-state">
            <h1 className="text-3xl font-bold text-white">Job not found</h1>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              The role may have been removed or the link is no longer valid.
            </p>
            <Link to="/jobs" className="secondary-btn mt-6">
              Back to jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const ownerId = job?.employer?._id || job?.employer || job?.createdBy;
  const isOwner = String(ownerId) === String(user?.id);
  const skills = getJobSkills(job.skills);

  return (
    <div className="page-shell">
      <div className="content-shell space-y-6">
        <Link to="/jobs" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-teal-300">
          <ArrowLeftIcon className="h-4 w-4" />
          Back to job search
        </Link>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
            <div className="absolute -right-10 top-0 h-44 w-44 rounded-full bg-orange-200/70 blur-3xl" />
            <div className="absolute left-0 top-16 h-28 w-28 rounded-full bg-teal-200/60 blur-3xl" />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center gap-3">
                <span className="hero-badge">
                  <SparklesIcon className="h-4 w-4" />
                  {job.category || 'Open role'}
                </span>
                <span className="soft-badge">{formatPostedDate(job.createdAt)}</span>
              </div>

              <h1 className="mt-6 text-4xl font-bold text-white sm:text-5xl">{job.title}</h1>

              <div className="mt-5 flex flex-wrap gap-3">
                <span className="soft-badge">
                  <BuildingOffice2Icon className="h-4 w-4" />
                  {job.company}
                </span>
                <span className="soft-badge">
                  <MapPinIcon className="h-4 w-4" />
                  {formatJobLocation(job.location)}
                </span>
                <span className="soft-badge">
                  <CurrencyRupeeIcon className="h-4 w-4" />
                  {formatJobSalary(job.salary)}
                </span>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-2">
                <div className="rounded-[24px] bg-slate-900/60 p-5">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Location</div>
                  <p className="mt-3 text-lg font-semibold text-slate-100">{formatJobLocation(job.location)}</p>
                </div>
                <div className="rounded-[24px] bg-slate-900/60 p-5">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Salary</div>
                  <p className="mt-3 text-lg font-semibold text-slate-100">{formatJobSalary(job.salary)}</p>
                </div>
                <div className="rounded-[24px] bg-slate-900/60 p-5">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Role type</div>
                  <p className="mt-3 text-lg font-semibold text-slate-100">{job.type || 'Not specified'}</p>
                </div>
                <div className="rounded-[24px] bg-slate-900/60 p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    <CalendarDaysIcon className="h-4 w-4" />
                    Posted
                  </div>
                  <p className="mt-3 text-lg font-semibold text-slate-100">{formatPostedDate(job.createdAt)}</p>
                </div>
              </div>

              <div className="mt-10">
                <div className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">Job description</div>
                <p className="mt-4 whitespace-pre-line text-base leading-8 text-slate-300">
                  {job.description || 'No description provided.'}
                </p>
              </div>

              <div className="mt-10">
                <div className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">Required skills</div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {skills.length > 0 ? (
                    skills.map((skill) => (
                      <span key={skill} className="chip">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="chip">Skills not specified</span>
                  )}
                </div>
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="surface-card-strong p-6 xl:sticky xl:top-28">
              <h2 className="text-2xl font-bold text-white">Next action</h2>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                The action area now stays separate from the description so users can decide faster without losing context.
              </p>

              <div className="mt-6 flex flex-col gap-3">
                {user?.role === 'jobseeker' && (
                  <button onClick={() => navigate(`/apply/${id}`)} className="primary-btn w-full">
                    Apply now
                  </button>
                )}

                {!user && (
                  <Link to="/login" className="primary-btn w-full">
                    Sign in to apply
                  </Link>
                )}

                {user?.role === 'employer' && isOwner && (
                  <>
                    <button
                      onClick={() => navigate(`/employer/edit-job/${id}`)}
                      className="secondary-btn w-full"
                    >
                      Edit job
                    </button>
                    <button
                      onClick={deleteJob}
                      className="ghost-btn w-full border-red-700/50 text-red-600 hover:border-red-300 hover:bg-red-900/40 hover:text-red-300"
                    >
                      <TrashIcon className="h-4 w-4" />
                      Delete job
                    </button>
                  </>
                )}

                {user?.role === 'admin' && (
                  <button
                    onClick={deleteJob}
                    className="ghost-btn w-full border-red-700/50 text-red-600 hover:border-red-300 hover:bg-red-900/40 hover:text-red-300"
                  >
                    <TrashIcon className="h-4 w-4" />
                    Remove listing
                  </button>
                )}
              </div>

              <div className="mt-6 rounded-[24px] bg-slate-800 p-5 text-slate-100">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">Role snapshot</div>
                <div className="mt-4 space-y-3 text-sm text-slate-300">
                  <p>Company: <span className="font-semibold text-white">{job.company}</span></p>
                  <p>Category: <span className="font-semibold text-white">{job.category || 'General'}</span></p>
                  <p>Type: <span className="font-semibold text-white">{job.type || 'Not specified'}</span></p>
                  <p>Views: <span className="font-semibold text-white">{job.views || 0}</span></p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default JobDetails;
