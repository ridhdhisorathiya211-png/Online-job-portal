import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { getJobApplicants } from '../api/api';
import ScheduleInterview from './ScheduleInterview';

const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || 'http://localhost:5000';

function Applicants() {
  const { jobId } = useParams();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplicationId, setSelectedApplicationId] = useState(null);

  useEffect(() => {
    fetchApplicants();
  }, []);

  const fetchApplicants = async () => {
    try {
      const res = await getJobApplicants(jobId);
      setApplicants(res.data);
    } catch (error) {
      toast.error('Failed to fetch applicants.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getResumeUrl = (resumePath) => {
    if (!resumePath) return '';
    if (/^https?:\/\//i.test(resumePath)) return resumePath;
    return `${API_ORIGIN}/${String(resumePath).replace(/^\/+/, '').replace(/\\/g, '/')}`;
  };

  const updateStatus = async (applicationId, status) => {
    try {
      await axios.put(`/api/applications/${applicationId}/status`, { status });
      setApplicants((currentApplicants) =>
        currentApplicants.map((applicant) =>
          applicant._id === applicationId ? { ...applicant, status } : applicant
        )
      );
      toast.success(`Application marked as ${status}`);
    } catch (error) {
      toast.error('Failed to update applicant status.');
      console.error(error);
    }
  };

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
            <div className="h-5 w-32 rounded-full bg-slate-700" />
            <div className="mt-6 h-12 w-1/2 rounded-full bg-slate-700" />
            <div className="mt-8 h-72 rounded-[28px] bg-slate-700" />
          </div>
        </div>
      </div>
    );
  }

  if (applicants.length === 0) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="empty-state">
            <h1 className="text-2xl font-bold text-white">No applicants for this job yet</h1>
            <p className="mt-3 text-sm leading-7 text-slate-400">Candidates will appear here as soon as applications come in.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="content-shell space-y-6">
        <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-12 top-0 h-52 w-52 rounded-full bg-orange-200/70 blur-3xl" />
          <div className="absolute left-0 top-10 h-40 w-40 rounded-full bg-teal-200/60 blur-3xl" />

          <div className="relative z-10">
            <span className="hero-badge">Applicant review</span>
            <h1 className="section-heading mt-6">Review candidates with cleaner status handling.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              Resume access, skills, and status actions now sit in one clearer layout so you can move faster through screening.
            </p>
          </div>
        </section>

        <section className="grid gap-5">
          {applicants.map((applicant) => (
            <article key={applicant._id} className="surface-card-strong lift-card p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl font-bold text-white">{applicant.name}</h2>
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
                      View resume
                    </a>
                  )}
                  <button
                    className="ghost-btn border-violet-700/50 text-violet-300 hover:border-violet-300 hover:bg-violet-900/40"
                    onClick={() => updateStatus(applicant._id, 'Shortlisted')}
                    disabled={applicant.status === 'Selected' || applicant.status === 'Hired'}
                  >
                    Shortlist
                  </button>
                  <button
                    className="ghost-btn border-red-700/50 text-red-600 hover:border-red-300 hover:bg-red-900/40 hover:text-red-300"
                    onClick={() => updateStatus(applicant._id, 'Rejected')}
                    disabled={applicant.status === 'Selected' || applicant.status === 'Hired'}
                  >
                    Reject
                  </button>
                  <button
                    className="secondary-btn"
                    onClick={() => setSelectedApplicationId(applicant._id)}
                    disabled={applicant.status === 'Interview Scheduled' || applicant.status === 'Selected' || applicant.status === 'Hired'}
                  >
                    Interview
                  </button>
                  <button
                    className="primary-btn"
                    onClick={() => updateStatus(applicant._id, 'Selected')}
                    disabled={applicant.status === 'Selected' || applicant.status === 'Hired' || applicant.status === 'Rejected'}
                  >
                    Select
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>

        {selectedApplicationId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-800/50 p-4 backdrop-blur-sm">
            <div className="surface-card-strong relative w-full max-w-xl p-6">
              <button
                onClick={() => setSelectedApplicationId(null)}
                className="absolute right-5 top-5 rounded-full bg-slate-800 p-2 text-slate-400 hover:bg-slate-700"
                aria-label="Close interview modal"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
              <ScheduleInterview
                applicationId={selectedApplicationId}
                onClose={() => setSelectedApplicationId(null)}
                onSuccess={() => {
                  setSelectedApplicationId(null);
                  fetchApplicants();
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Applicants;
