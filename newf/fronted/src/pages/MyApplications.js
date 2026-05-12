import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { CalendarDaysIcon, CheckBadgeIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await axios.get('/api/applications/my');
      setApplications(Array.isArray(res.data) ? res.data : res.data.applications || []);
    } catch (err) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const interviewNotifications = applications.filter(
    (application) => application.status === 'Interview Scheduled' && application.interview?.scheduled
  );

  const getStatusBadge = (status) => {
    if (status === 'Selected' || status === 'Hired') {
      return <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold tracking-wide text-emerald-800">SELECTED</span>;
    }
    if (status === 'Interview Scheduled') {
      return <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold tracking-wide text-blue-800">INTERVIEW SCHEDULED</span>;
    }
    if (status === 'Shortlisted') {
      return <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold tracking-wide text-violet-800">SHORTLISTED</span>;
    }
    if (status === 'Rejected') {
      return <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold tracking-wide text-red-800">REJECTED</span>;
    }
    return <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-bold tracking-wide text-slate-300">APPLIED</span>;
  };

  if (loading) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="surface-card-strong loading-pulse p-8">
            <div className="h-5 w-32 rounded-full bg-slate-700" />
            <div className="mt-6 h-12 w-1/2 rounded-full bg-slate-700" />
            <div className="mt-8 h-48 rounded-[28px] bg-slate-700" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="content-shell space-y-8">
        <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-10 top-0 h-52 w-52 rounded-full bg-orange-200/70 blur-3xl" />
          <div className="absolute left-0 top-8 h-36 w-36 rounded-full bg-teal-200/60 blur-3xl" />

          <div className="relative z-10">
            <span className="hero-badge">
              <CheckBadgeIcon className="h-4 w-4" />
              Application tracking
            </span>
            <h1 className="section-heading mt-6">Follow every application without digging through clutter.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              Status changes, interview timing, and job details are grouped in one cleaner workspace so progress stays easy to read.
            </p>
          </div>
        </section>

        {interviewNotifications.length > 0 && (
          <section className="surface-card-strong p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-blue-900/40 p-3 text-blue-300">
                <CalendarDaysIcon className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Interview notifications</h2>
                <p className="mt-1 text-sm text-slate-400">Upcoming interviews stay pinned here for quicker review.</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {interviewNotifications.map((application) => (
                <div key={`notice-${application._id}`} className="rounded-[24px] border border-blue-100 bg-blue-900/40/80 p-5">
                  <p className="text-lg font-bold text-white">{application.job?.title || 'Interview Scheduled'}</p>
                  <p className="mt-1 text-sm text-slate-400">
                    {application.employer?.profile?.companyName || application.employer?.name || 'Company'}
                  </p>
                  <p className="mt-4 text-sm font-semibold text-blue-900">
                    {new Date(application.interview.date).toLocaleDateString()} at {application.interview.time}
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-blue-300">
                    {application.interview.type || 'video'}
                    {application.interview.location ? ` | ${application.interview.location}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {applications.length > 0 ? (
          <section className="surface-card-strong overflow-hidden">
            <div className="border-b border-white/10 bg-slate-900/60 px-6 py-5 sm:px-8">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-teal-900/40 p-3 text-teal-300">
                  <DocumentTextIcon className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Submitted applications</h2>
                  <p className="mt-1 text-sm text-slate-400">{applications.length} active record(s)</p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/60 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    <th className="px-6 py-4 sm:px-8">Job details</th>
                    <th className="px-6 py-4">Company</th>
                    <th className="px-6 py-4">Applied on</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-slate-900/60">
                  {applications.map((application) => (
                    <React.Fragment key={application._id}>
                      <tr className="border-b border-slate-800/80 text-sm text-slate-400">
                        <td className="px-6 py-5 sm:px-8">
                          <div className="font-bold text-slate-100">{application.job?.title || 'Unknown Job'}</div>
                          <div className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-teal-300">
                            {application.job?.type || 'N/A'} | {application.job?.location?.city || 'Remote'}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          {application.employer?.profile?.companyName || application.employer?.name || 'Unknown Company'}
                        </td>
                        <td className="px-6 py-5">{new Date(application.appliedAt).toLocaleDateString()}</td>
                        <td className="px-6 py-5">{getStatusBadge(application.status)}</td>
                      </tr>

                      {application.status === 'Interview Scheduled' && application.interview?.scheduled && (
                        <tr className="bg-blue-900/40/80 text-sm text-blue-900">
                          <td colSpan="4" className="border-l-4 border-blue-500 px-6 py-4 sm:px-8">
                            Interview: {new Date(application.interview.date).toLocaleDateString()} at {application.interview.time}
                            <span className="ml-4 font-semibold">
                              {application.interview.type}
                              {application.interview.location ? ` (${application.interview.location})` : ''}
                            </span>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <div className="empty-state">
            <h3 className="text-2xl font-bold text-white">No applications found</h3>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              Start applying to roles and they will appear here with their latest status updates.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyApplications;
