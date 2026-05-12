import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { ChartBarIcon } from '@heroicons/react/24/outline';

function Reports() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await axios.get('/api/admin/reports');
      setReports(res.data);
    } catch (error) {
      toast.error('Failed to fetch reports.');
      console.error(error);
    } finally {
      setLoading(false);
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

  if (!reports) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="empty-state">
            <h1 className="text-2xl font-bold text-white">No reports available</h1>
            <p className="mt-3 text-sm leading-7 text-slate-400">Report data will appear here when the reporting endpoint returns results.</p>
          </div>
        </div>
      </div>
    );
  }

  const metricCards = [
    { label: 'Total applications', value: reports.totalApplications },
    { label: 'Total hires', value: reports.totalHires },
    { label: 'Active jobs', value: reports.activeJobs },
    { label: 'Fraud users', value: reports.fraudUsers },
    { label: 'Spam jobs', value: reports.spamJobs },
    { label: 'Security alerts', value: reports.securityAlerts },
  ];

  return (
    <div className="page-shell">
      <div className="content-shell space-y-8">
        <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-12 top-0 h-52 w-52 rounded-full bg-orange-200/70 blur-3xl" />
          <div className="absolute left-0 top-10 h-40 w-40 rounded-full bg-teal-200/60 blur-3xl" />

          <div className="relative z-10">
            <span className="hero-badge">
              <ChartBarIcon className="h-4 w-4" />
              Reporting
            </span>
            <h1 className="section-heading mt-6">Read platform health and hiring movement at a glance.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              This report view now combines outcome metrics, status breakdowns, and recent application activity in one cleaner analytics surface.
            </p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {metricCards.map((card) => (
            <article key={card.label} className="surface-card-strong p-5 text-center">
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">{card.label}</div>
              <div className="mt-3 text-4xl font-bold text-white">{card.value}</div>
            </article>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="surface-card-strong p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-white">Application status</h2>
            <div className="mt-6 space-y-3">
              {Object.entries(reports.applicationReport || {}).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between rounded-[22px] bg-slate-900/60 px-5 py-4">
                  <span className="font-semibold text-slate-300">{status}</span>
                  <span className="text-xl font-bold text-white">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card-strong p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-white">Recent applications</h2>
            {reports.recentApplications?.length ? (
              <div className="mt-6 space-y-3">
                {reports.recentApplications.map((application) => (
                  <div key={application._id} className="rounded-[22px] bg-slate-900/60 px-5 py-4">
                    <p className="font-bold text-slate-100">{application.applicantName}</p>
                    <p className="mt-1 text-sm text-slate-400">{application.applicantEmail}</p>
                    <p className="mt-3 text-sm text-slate-300">
                      {application.jobTitle} at {application.company}
                    </p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                      {application.status} on {new Date(application.appliedAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-sm text-slate-400">No recent applications found.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Reports;
