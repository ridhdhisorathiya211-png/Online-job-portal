import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { CheckBadgeIcon } from '@heroicons/react/24/outline';

const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || 'http://localhost:5000';

function HiringHistory() {
  const [hiredCandidates, setHiredCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHiredCandidates();
  }, []);

  const fetchHiredCandidates = async () => {
    try {
      const res = await axios.get('/api/hiring-history');
      setHiredCandidates(res.data);
    } catch (error) {
      toast.error('Failed to fetch hiring history.');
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

  if (hiredCandidates.length === 0) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="empty-state">
            <h1 className="text-2xl font-bold text-white">No selected candidates yet</h1>
            <p className="mt-3 text-sm leading-7 text-slate-400">Your hiring history will appear here once candidates are selected.</p>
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
              Hiring history
            </span>
            <h1 className="section-heading mt-6">See the candidates who made it through the pipeline.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              Past selections are now easier to review, compare, and revisit for future hiring context.
            </p>
          </div>
        </section>

        <section className="grid gap-5">
          {hiredCandidates.map((candidate) => (
            <article key={candidate._id} className="surface-card-strong lift-card p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">{candidate.name}</h2>
                  <p className="mt-2 text-sm text-slate-400">{candidate.email}</p>
                  <p className="mt-1 text-sm text-slate-400">{candidate.phone || 'No phone provided'}</p>
                  <p className="mt-4 text-sm leading-7 text-slate-400">
                    Selected for <span className="font-semibold text-slate-100">{candidate.jobTitle}</span> at {candidate.company}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Selected on {new Date(candidate.hiredAt).toLocaleDateString()}
                  </p>
                </div>
                {candidate.resume && (
                  <a
                    href={getResumeUrl(candidate.resume)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="secondary-btn"
                  >
                    View resume
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}

export default HiringHistory;
