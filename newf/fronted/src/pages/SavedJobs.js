import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { BookmarkIcon, BuildingOffice2Icon, TrashIcon } from '@heroicons/react/24/outline';
import { formatJobLocation, formatJobSalary } from '../utils/jobDisplay';

function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    try {
      const response = await axios.get('/api/users/saved-jobs');
      setSavedJobs(response.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch saved jobs.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const removeJob = async (jobId) => {
    try {
      await axios.post(`/api/jobs/${jobId}/save`);
      setSavedJobs((currentJobs) => currentJobs.filter((job) => job._id !== jobId));
      toast.success('Job removed from saved list.');
    } catch (error) {
      toast.error('Failed to remove job.');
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
              <BookmarkIcon className="h-4 w-4" />
              Saved roles
            </span>
            <h1 className="section-heading mt-6">Keep strong opportunities in one shortlist.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              Saved jobs now sit in a cleaner review space so it is easier to compare opportunities and move back into applying.
            </p>
          </div>
        </section>

        {savedJobs.length > 0 ? (
          <section className="grid gap-5">
            {savedJobs.map((job) => (
              <article key={job._id} className="surface-card-strong lift-card p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap gap-2">
                      <span className="soft-badge">
                        <BuildingOffice2Icon className="h-4 w-4" />
                        {job.company}
                      </span>
                      <span className="soft-badge">{formatJobLocation(job.location)}</span>
                      <span className="soft-badge">{formatJobSalary(job.salary)}</span>
                    </div>
                    <h2 className="mt-4 text-2xl font-bold text-white">{job.title}</h2>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Link to={`/jobs/${job._id}`} className="secondary-btn">
                      View details
                    </Link>
                    <Link to={`/apply/${job._id}`} className="primary-btn">
                      Apply now
                    </Link>
                    <button
                      onClick={() => removeJob(job._id)}
                      className="ghost-btn border-red-700/50 text-red-600 hover:border-red-300 hover:bg-red-900/40 hover:text-red-300"
                    >
                      <TrashIcon className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <div className="empty-state">
            <h3 className="text-2xl font-bold text-white">No saved jobs yet</h3>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              Save promising roles as you browse and they will appear here for quick comparison.
            </p>
            <Link to="/jobs" className="secondary-btn mt-6">
              Browse jobs
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default SavedJobs;
