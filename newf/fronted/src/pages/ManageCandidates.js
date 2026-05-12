import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import { UserGroupIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { getJobApplicants, getMyPostedJobs } from '../api/api';
import ScheduleInterview from './ScheduleInterview';

const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || 'http://localhost:5000';

function ManageCandidates() {
  const [jobs, setJobs] = useState([]);
  const [applicantsMap, setApplicantsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
  const [selectedApplicationForInterview, setSelectedApplicationForInterview] = useState(null);
  const hasFetchedRef = useRef(false);
  const navigate = useNavigate();

  const getResumeUrl = (resumePath) => {
    if (!resumePath) return '';
    if (/^https?:\/\//i.test(resumePath)) return resumePath;
    return `${API_ORIGIN}/${String(resumePath).replace(/^\/+/, '').replace(/\\/g, '/')}`;
  };

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchJobsAndApplicants();
  }, []);

  const fetchJobsAndApplicants = async () => {
    try {
      const jobsRes = await getMyPostedJobs();
      setJobs(jobsRes.data);

      const applicantsData = {};
      await Promise.all(
        jobsRes.data.map(async (job) => {
          try {
            const res = await getJobApplicants(job._id);
            applicantsData[job._id] = res.data;
          } catch (error) {
            toast.error(`Failed to fetch applicants for ${job.title}`);
            applicantsData[job._id] = [];
            console.error(error);
          }
        })
      );
      setApplicantsMap(applicantsData);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch jobs or applicants.', { toastId: 'employer-manage-candidates-fetch' });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (appId, newStatus) => {
    try {
      await axios.put(`/api/applications/${appId}/status`, { status: newStatus });
      toast.success(`Application marked as ${newStatus}`);
      fetchJobsAndApplicants();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const openInterviewModal = (applicationId) => {
    setSelectedApplicationForInterview(applicationId);
    setIsInterviewModalOpen(true);
  };

  const totalCandidates = Object.values(applicantsMap).reduce((total, applicants) => total + applicants.length, 0);
  const shortlistedCandidates = Object.values(applicantsMap).reduce(
    (total, applicants) => total + applicants.filter((candidate) => candidate.status === 'Shortlisted').length,
    0
  );
  const selectedCandidates = Object.values(applicantsMap).reduce(
    (total, applicants) => total + applicants.filter((candidate) => candidate.status === 'Selected' || candidate.status === 'Hired').length,
    0
  );

  const metrics = [
    { label: 'Posted jobs', value: jobs.length },
    { label: 'Total candidates', value: totalCandidates },
    { label: 'Shortlisted', value: shortlistedCandidates },
    { label: 'Selected', value: selectedCandidates },
  ];

  const getStatusClasses = (status) => {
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
              <UserGroupIcon className="h-4 w-4" />
              Candidate pipeline
            </span>
            <h1 className="section-heading mt-6">Review every pipeline stage in one clearer employer workspace.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              Metrics, applicant lists, and next actions now sit closer together so screening and interview scheduling take fewer clicks.
            </p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <article key={metric.label} className="surface-card-strong p-5">
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">{metric.label}</div>
              <div className="mt-2 text-4xl font-bold text-white">{metric.value}</div>
            </article>
          ))}
        </section>

        {jobs.length === 0 ? (
          <div className="empty-state">
            <h2 className="text-2xl font-bold text-white">No jobs posted yet</h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">Post a job first to start receiving applicants.</p>
            <button onClick={() => navigate('/employer/post-job')} className="primary-btn mt-6">
              Post job
            </button>
          </div>
        ) : (
          <section className="grid gap-6">
            {jobs.map((job) => (
              <article key={job._id} className="surface-card-strong overflow-hidden">
                <div className="border-b border-white/10 bg-slate-900/60 px-6 py-6 sm:px-8">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white">{job.title}</h2>
                      <p className="mt-2 text-sm text-slate-400">{job.company} • {applicantsMap[job._id]?.length || 0} applicants</p>
                    </div>
                    <button onClick={() => navigate(`/employer/jobs/${job._id}/applicants`)} className="secondary-btn">
                      Open applicant page
                    </button>
                  </div>
                </div>

                {applicantsMap[job._id] && applicantsMap[job._id].length > 0 ? (
                  <div className="grid gap-4 p-6 sm:p-8">
                    {applicantsMap[job._id].map((applicant) => (
                      <div key={applicant._id} className="rounded-[24px] border border-white/10 bg-slate-900/60 p-5">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                          <div className="max-w-3xl">
                            <div className="flex flex-wrap items-center gap-3">
                              <h3 className="text-xl font-bold text-white">{applicant.name}</h3>
                              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold tracking-wide ${getStatusClasses(applicant.status)}`}>
                                {applicant.status || 'Applied'}
                              </span>
                            </div>
                            <p className="mt-2 text-sm text-slate-400">{applicant.email}</p>
                            <p className="mt-1 text-sm text-slate-400">{applicant.phone || 'No phone provided'}</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                              {(applicant.skills || []).length > 0 ? (
                                applicant.skills.map((skill) => <span key={`${applicant._id}-${skill}`} className="chip">{skill}</span>)
                              ) : (
                                <span className="chip">Skills not provided</span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-3 lg:max-w-[360px] lg:justify-end">
                            {applicant.resume && (
                              <a
                                href={getResumeUrl(applicant.resume)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="secondary-btn"
                              >
                                Resume
                              </a>
                            )}
                            <button
                              onClick={() => updateStatus(applicant._id, 'Shortlisted')}
                              className="ghost-btn border-violet-700/50 text-violet-300 hover:border-violet-300 hover:bg-violet-900/40"
                              disabled={applicant.status === 'Selected' || applicant.status === 'Hired'}
                            >
                              Shortlist
                            </button>
                            <button
                              onClick={() => updateStatus(applicant._id, 'Rejected')}
                              className="ghost-btn border-red-700/50 text-red-600 hover:border-red-300 hover:bg-red-900/40 hover:text-red-300"
                              disabled={applicant.status === 'Selected' || applicant.status === 'Hired'}
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => openInterviewModal(applicant._id)}
                              className="secondary-btn"
                              disabled={applicant.status === 'Interview Scheduled' || applicant.status === 'Selected' || applicant.status === 'Hired'}
                            >
                              Interview
                            </button>
                            <button
                              onClick={() => updateStatus(applicant._id, 'Selected')}
                              className="primary-btn"
                              disabled={applicant.status === 'Selected' || applicant.status === 'Hired' || applicant.status === 'Rejected'}
                            >
                              Select
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="px-6 py-10 text-center text-sm text-slate-400 sm:px-8">No applicants for this job yet.</div>
                )}
              </article>
            ))}
          </section>
        )}

        {isInterviewModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-800/50 p-4 backdrop-blur-sm">
            <div className="surface-card-strong relative w-full max-w-xl p-6">
              <button
                onClick={() => setIsInterviewModalOpen(false)}
                className="absolute right-5 top-5 rounded-full bg-slate-800 p-2 text-slate-400 hover:bg-slate-700"
                aria-label="Close interview modal"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
              <ScheduleInterview
                applicationId={selectedApplicationForInterview}
                onClose={() => setIsInterviewModalOpen(false)}
                onSuccess={() => {
                  setIsInterviewModalOpen(false);
                  fetchJobsAndApplicants();
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageCandidates;
