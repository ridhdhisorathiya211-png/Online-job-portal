import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  BriefcaseIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  CheckBadgeIcon,
  UserGroupIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import ScheduleInterview from './ScheduleInterview';
import { formatJobLocation } from '../utils/jobDisplay';

function EmployerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [selectedApplicantInfo, setSelectedApplicantInfo] = useState({ applicationId: null, jobIdx: null, appIdx: null });
  const hasFetchedRef = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get('/api/jobs/employer/my-jobs');
      setJobs(res.data.jobs || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load your jobs', { toastId: 'employer-dashboard-jobs-fetch' });
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (appId, newStatus, jobIndex, appIndex) => {
    try {
      await axios.put(`/api/applications/${appId}/status`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      const updatedJobs = [...jobs];
      updatedJobs[jobIndex].applicants[appIndex].status = newStatus;
      setJobs(updatedJobs);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const totalApplicants = jobs.reduce((total, job) => total + (job.applicants?.length || 0), 0);
  const interviewsScheduled = jobs.reduce(
    (total, job) => total + (job.applicants?.filter((applicant) => applicant.status === 'Interview Scheduled').length || 0),
    0
  );
  const selectedCandidates = jobs.reduce(
    (total, job) => total + (job.applicants?.filter((applicant) => applicant.status === 'Selected' || applicant.status === 'Hired').length || 0),
    0
  );

  const metricCards = [
    {
      label: 'Posted jobs',
      value: jobs.length,
      icon: <BriefcaseIcon className="h-6 w-6" />,
      tone: 'text-teal-300 bg-teal-900/40',
    },
    {
      label: 'Total applicants',
      value: totalApplicants,
      icon: <UserGroupIcon className="h-6 w-6" />,
      tone: 'text-orange-300 bg-orange-900/40',
    },
    {
      label: 'Interviews scheduled',
      value: interviewsScheduled,
      icon: <CalendarDaysIcon className="h-6 w-6" />,
      tone: 'text-blue-300 bg-blue-900/40',
    },
    {
      label: 'Selected candidates',
      value: selectedCandidates,
      icon: <CheckBadgeIcon className="h-6 w-6" />,
      tone: 'text-emerald-300 bg-emerald-900/40',
    },
  ];

  const actionCards = [
    {
      title: 'Post a new role',
      description: 'Create a new opening with cleaner job metadata and make it live in minutes.',
      onClick: () => navigate('/employer/post-job'),
    },
    {
      title: 'Manage current jobs',
      description: 'Review active listings, make edits, and keep open roles up to date.',
      onClick: () => navigate('/employer/manage-jobs'),
    },
    {
      title: 'Review candidates',
      description: 'Shortlist, reject, or move applicants into interview without leaving this workflow.',
      onClick: () => navigate('/employer/candidates'),
    },
    {
      title: 'Check hiring history',
      description: 'Look back at filled roles and previous candidate outcomes for context.',
      onClick: () => navigate('/employer/hiring-history'),
    },
  ];

  const getStatusClassName = (status) => {
    if (status === 'Selected' || status === 'Hired') return 'bg-emerald-100 text-emerald-800';
    if (status === 'Shortlisted') return 'bg-violet-100 text-violet-800';
    if (status === 'Rejected') return 'bg-red-100 text-red-800';
    if (status === 'Interview Scheduled') return 'bg-blue-100 text-blue-800';
    return 'bg-slate-800 text-slate-300';
  };

  if (loading) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="surface-card-strong loading-pulse p-8">
            <div className="h-5 w-32 rounded-full bg-slate-700" />
            <div className="mt-6 h-12 w-1/2 rounded-full bg-slate-700" />
            <div className="mt-8 grid gap-4 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={`employer-metric-${index}`} className="h-32 rounded-[24px] bg-slate-700" />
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
          <div className="absolute -right-16 top-0 h-56 w-56 rounded-full bg-orange-200/70 blur-3xl" />
          <div className="absolute left-0 top-10 h-40 w-40 rounded-full bg-teal-200/60 blur-3xl" />

          <div className="relative z-10">
            <span className="hero-badge">
              <ChartBarIcon className="h-4 w-4" />
              Employer dashboard
            </span>
            <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <h1 className="section-heading">Hire with a cleaner view of jobs, applicants, and next steps.</h1>
                <p className="section-copy mt-5 text-base sm:text-lg">
                  The dashboard now foregrounds the metrics and actions employers actually use most, while keeping candidate management directly attached to each job.
                </p>
              </div>

              <button onClick={() => navigate('/employer/post-job')} className="primary-btn">
                <BriefcaseIcon className="h-5 w-5" />
                Post new job
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {metricCards.map((card) => (
            <article key={card.label} className="surface-card-strong p-5">
              <div className={`inline-flex rounded-2xl p-3 ${card.tone}`}>{card.icon}</div>
              <div className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">{card.label}</div>
              <div className="mt-2 text-4xl font-bold text-white">{card.value}</div>
            </article>
          ))}
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {actionCards.map((card) => (
            <button
              key={card.title}
              onClick={card.onClick}
              className="surface-card-strong lift-card p-6 text-left"
            >
              <div className="text-lg font-bold text-white">{card.title}</div>
              <p className="mt-3 text-sm leading-7 text-slate-400">{card.description}</p>
            </button>
          ))}
        </section>

        {jobs.length > 0 ? (
          <section className="space-y-6">
            {jobs.map((job, jobIdx) => (
              <article key={job._id} className="surface-card-strong overflow-hidden">
                <div className="border-b border-white/10 bg-slate-900/60 px-6 py-6 sm:px-8">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap gap-2">
                        <span className="soft-badge">{job.category || 'Open role'}</span>
                        <span className="soft-badge">{job.type || 'Type not set'}</span>
                      </div>
                      <h2 className="mt-4 text-3xl font-bold text-white">{job.title}</h2>
                      <div className="mt-3 flex flex-wrap gap-3 text-sm font-medium text-slate-400">
                        <span>{formatJobLocation(job.location)}</span>
                        <span>{job.views || 0} views</span>
                        <span>{job.applicants?.length || 0} applicants</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => navigate(`/employer/jobs/${job._id}/applicants`)}
                        className="secondary-btn"
                      >
                        View applicants
                      </button>
                      <button
                        onClick={() => navigate(`/employer/edit-job/${job._id}`)}
                        className="ghost-btn"
                      >
                        Edit job
                      </button>
                    </div>
                  </div>
                </div>

                {job.applicants && job.applicants.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-900/60 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                          <th className="px-6 py-4 sm:px-8">Candidate</th>
                          <th className="px-6 py-4">Applied</th>
                          <th className="px-6 py-4">Resume & skills</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-slate-900/60">
                        {job.applicants.map((app, appIdx) => (
                          <tr key={app._id} className="border-b border-slate-800/80 align-top text-sm text-slate-400">
                            <td className="px-6 py-5 font-semibold text-slate-100 sm:px-8">
                              {typeof app.applicant === 'object' ? app.applicant?.name || 'Unknown' : app.applicant}
                            </td>
                            <td className="px-6 py-5">
                              {new Date(app.appliedAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-5">
                              {app.resume ? (
                                <a
                                  href={`http://localhost:5000/${app.resume.replace(/\\/g, '/')}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-semibold text-teal-300 underline decoration-teal-200 underline-offset-4 hover:text-teal-800"
                                >
                                  View resume
                                </a>
                              ) : (
                                <span className="text-slate-400">Not provided</span>
                              )}
                              {Array.isArray(app.applicant?.profile?.skills) && app.applicant.profile.skills.length > 0 && (
                                <div className="mt-2 text-xs text-slate-400">
                                  Skills: {app.applicant.profile.skills.join(', ')}
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-5">
                              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold tracking-wide ${getStatusClassName(app.status)}`}>
                                {app.status.toUpperCase()}
                              </span>
                            </td>
                            <td className="px-6 py-5">
                              <div className="flex flex-wrap gap-2">
                                <button
                                  disabled={app.status === 'Shortlisted'}
                                  onClick={() => updateStatus(app._id, 'Shortlisted', jobIdx, appIdx)}
                                  className="rounded-full border border-teal-700/50 bg-teal-900/40 px-3 py-2 text-xs font-semibold text-teal-300 transition hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  Shortlist
                                </button>
                                <button
                                  disabled={app.status === 'Interview Scheduled' || app.status === 'Selected' || app.status === 'Hired'}
                                  onClick={() => {
                                    setSelectedApplicantInfo({ applicationId: app._id, jobIdx, appIdx });
                                    setShowInterviewModal(true);
                                  }}
                                  className="rounded-full border border-blue-700/50 bg-blue-900/40 px-3 py-2 text-xs font-semibold text-blue-300 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  Interview
                                </button>
                                <button
                                  disabled={app.status === 'Rejected'}
                                  onClick={() => updateStatus(app._id, 'Rejected', jobIdx, appIdx)}
                                  className="rounded-full border border-red-700/50 bg-red-900/40 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  Reject
                                </button>
                                <button
                                  disabled={app.status === 'Selected' || app.status === 'Hired' || app.status === 'Rejected'}
                                  onClick={() => updateStatus(app._id, 'Selected', jobIdx, appIdx)}
                                  className="rounded-full border border-emerald-700/50 bg-emerald-900/40 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  Select
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="px-6 py-10 text-center text-sm text-slate-400 sm:px-8">
                    No applications received for this job yet.
                  </div>
                )}
              </article>
            ))}
          </section>
        ) : (
          <div className="empty-state">
            <h3 className="text-2xl font-bold text-white">No active jobs yet</h3>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              Create your first listing to start bringing candidates into the new dashboard flow.
            </p>
            <button onClick={() => navigate('/employer/post-job')} className="primary-btn mt-6">
              Post your first job
            </button>
          </div>
        )}

        {showInterviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-800/50 p-4 backdrop-blur-sm">
            <div className="surface-card-strong relative w-full max-w-xl p-6">
              <button
                onClick={() => setShowInterviewModal(false)}
                className="absolute right-5 top-5 rounded-full bg-slate-800 p-2 text-slate-400 hover:bg-slate-700"
                aria-label="Close interview modal"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
              <ScheduleInterview
                applicationId={selectedApplicantInfo.applicationId}
                onClose={() => setShowInterviewModal(false)}
                onSuccess={async () => {
                  setShowInterviewModal(false);
                  await fetchJobs();
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default EmployerDashboard;
