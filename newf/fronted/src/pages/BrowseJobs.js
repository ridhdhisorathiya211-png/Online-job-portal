import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  BookmarkIcon,
  BuildingOffice2Icon,
  CurrencyRupeeIcon,
  MapPinIcon,
  AdjustmentsHorizontalIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import {
  formatJobLocation,
  formatJobSalary,
  formatPostedDate,
  getJobDescriptionPreview,
  getJobSkills,
} from '../utils/jobDisplay';

const CATEGORIES = ['All', 'IT', 'Finance', 'Marketing', 'Sales', 'HR', 'Engineering', 'Healthcare', 'Education', 'Other'];

const defaultFilters = {
  search: '',
  category: 'All',
  location: '',
  company: '',
  minSalary: '',
  maxSalary: '',
};

function BrowseJobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [debouncedFilters, setDebouncedFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [savingJobId, setSavingJobId] = useState(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedFilters(filters);
    }, 250);

    return () => clearTimeout(timeout);
  }, [filters]);

  useEffect(() => {
    fetchJobs();
  }, [debouncedFilters]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (debouncedFilters.search) params.append('search', debouncedFilters.search);
      if (debouncedFilters.category !== 'All') params.append('category', debouncedFilters.category);
      if (debouncedFilters.location) params.append('location', debouncedFilters.location);
      if (debouncedFilters.company) params.append('company', debouncedFilters.company);
      if (debouncedFilters.minSalary) params.append('minSalary', debouncedFilters.minSalary);
      if (debouncedFilters.maxSalary) params.append('maxSalary', debouncedFilters.maxSalary);

      const res = await axios.get(`/api/jobs?${params.toString()}`);
      setJobs(res.data.jobs || []);
    } catch (err) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSaveJob = async (jobId) => {
    if (!user) {
      toast.warning('Please login first');
      return;
    }

    try {
      setSavingJobId(jobId);
      const response = await axios.post(`/api/jobs/${jobId}/save`);
      toast.success(response.data.message);
    } catch (error) {
      toast.error('Failed to save job');
    } finally {
      setSavingJobId(null);
    }
  };

  const clearFilters = () => {
    setFilters(defaultFilters);
  };

  const sortedJobs = [...jobs].sort((left, right) => {
    if (sortBy === 'title') {
      return (left.title || '').localeCompare(right.title || '');
    }

    if (sortBy === 'salary-high') {
      return (right.salary?.max || right.salary?.min || 0) - (left.salary?.max || left.salary?.min || 0);
    }

    if (sortBy === 'salary-low') {
      return (left.salary?.min || left.salary?.max || 0) - (right.salary?.min || right.salary?.max || 0);
    }

    return new Date(right.createdAt || 0) - new Date(left.createdAt || 0);
  });

  const activeFilterCount = Object.entries(filters).reduce((count, [key, value]) => {
    if (key === 'category') return count + (value !== 'All' ? 1 : 0);
    return count + (value ? 1 : 0);
  }, 0);

  return (
    <div className="page-shell">
      <div className="content-shell space-y-8">
        <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-10 top-0 h-48 w-48 rounded-full bg-orange-200/70 blur-3xl" />
          <div className="absolute left-0 top-10 h-36 w-36 rounded-full bg-teal-200/60 blur-3xl" />

          <div className="relative z-10">
            <span className="hero-badge">Browse openings</span>
            <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <h1 className="section-heading">Search roles with a layout built for real scanning.</h1>
                <p className="section-copy mt-5 max-w-2xl text-base sm:text-lg">
                  Filters stay anchored, job cards expose the information candidates usually hunt for first, and sorting gives you another fast way to narrow the list.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div className="stat-card">
                  <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Visible jobs</div>
                  <div className="mt-3 text-4xl font-bold text-white">{jobs.length}</div>
                </div>
                <div className="stat-card">
                  <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Active filters</div>
                  <div className="mt-3 text-4xl font-bold text-white">{activeFilterCount}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
          <aside className="surface-card-strong h-fit p-6 xl:sticky xl:top-28">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="soft-badge">
                  <AdjustmentsHorizontalIcon className="h-4 w-4" />
                  Filters
                </span>
                <h2 className="mt-4 text-2xl font-bold text-white">Tune the list</h2>
              </div>

              <button type="button" onClick={clearFilters} className="ghost-btn px-4 py-2">
                Reset
              </button>
            </div>

            <div className="mt-6 grid gap-4">
              <div className="field-shell">
                <label className="field-label" htmlFor="browse-search">
                  Search
                </label>
                <input
                  id="browse-search"
                  type="text"
                  name="search"
                  placeholder="Role, keyword, team..."
                  className="px-4 py-3"
                  value={filters.search}
                  onChange={handleChange}
                />
              </div>

              <div className="field-shell">
                <label className="field-label" htmlFor="browse-location">
                  Location
                </label>
                <input
                  id="browse-location"
                  type="text"
                  name="location"
                  placeholder="Remote, Pune, Delhi..."
                  className="px-4 py-3"
                  value={filters.location}
                  onChange={handleChange}
                />
              </div>

              <div className="field-shell">
                <label className="field-label" htmlFor="browse-company">
                  Company
                </label>
                <input
                  id="browse-company"
                  type="text"
                  name="company"
                  placeholder="Company name"
                  className="px-4 py-3"
                  value={filters.company}
                  onChange={handleChange}
                />
              </div>

              <div className="field-shell">
                <label className="field-label" htmlFor="browse-category">
                  Category
                </label>
                <select
                  id="browse-category"
                  name="category"
                  className="px-4 py-3"
                  value={filters.category}
                  onChange={handleChange}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                <div className="field-shell">
                  <label className="field-label" htmlFor="browse-min-salary">
                    Min salary
                  </label>
                  <input
                    id="browse-min-salary"
                    type="number"
                    name="minSalary"
                    placeholder="0"
                    className="px-4 py-3"
                    value={filters.minSalary}
                    onChange={handleChange}
                  />
                </div>

                <div className="field-shell">
                  <label className="field-label" htmlFor="browse-max-salary">
                    Max salary
                  </label>
                  <input
                    id="browse-max-salary"
                    type="number"
                    name="maxSalary"
                    placeholder="200000"
                    className="px-4 py-3"
                    value={filters.maxSalary}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <div className="field-label">Popular categories</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setFilters((current) => ({ ...current, category }))}
                      className={`chip ${filters.category === category ? 'chip-active' : ''}`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <section className="space-y-5">
            <div className="surface-card-strong flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Results</div>
                <h2 className="mt-2 text-2xl font-bold text-white">
                  {jobs.length > 0 ? `${jobs.length} role${jobs.length === 1 ? '' : 's'} available` : 'No matching roles yet'}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <label className="text-sm font-semibold text-slate-400" htmlFor="browse-sort">
                  Sort by
                </label>
                <select
                  id="browse-sort"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="w-[180px] px-4 py-3"
                >
                  <option value="newest">Newest</option>
                  <option value="title">Title A-Z</option>
                  <option value="salary-high">Salary high to low</option>
                  <option value="salary-low">Salary low to high</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid gap-5 md:grid-cols-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={`browse-loading-${index}`} className="surface-card-strong loading-pulse p-6">
                    <div className="h-5 w-24 rounded-full bg-slate-700" />
                    <div className="mt-5 h-8 w-3/4 rounded-full bg-slate-700" />
                    <div className="mt-3 h-4 w-1/2 rounded-full bg-slate-700" />
                    <div className="mt-6 h-24 rounded-[24px] bg-slate-700" />
                  </div>
                ))}
              </div>
            ) : sortedJobs.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2">
                {sortedJobs.map((job) => {
                  const skills = getJobSkills(job.skills);

                  return (
                    <article key={job._id} className="surface-card-strong lift-card flex h-full flex-col p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex flex-wrap gap-2">
                          <span className="soft-badge">
                            <BuildingOffice2Icon className="h-4 w-4" />
                            {job.company}
                          </span>
                          <span className="soft-badge">{job.category || 'General'}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSaveJob(job._id)}
                          className="ghost-btn px-4 py-2"
                        >
                          <BookmarkIcon className="h-4 w-4" />
                          {savingJobId === job._id ? 'Saving...' : 'Save'}
                        </button>
                      </div>

                      <Link to={`/jobs/${job._id}`} className="mt-5 block">
                        <h3 className="text-2xl font-bold text-white transition hover:text-teal-300">
                          {job.title}
                        </h3>
                      </Link>

                      <p className="mt-4 flex-1 text-sm leading-7 text-slate-400">
                        {getJobDescriptionPreview(job.description, 150)}
                      </p>

                      <div className="mt-5 grid gap-3">
                        <div className="rounded-[22px] bg-slate-900/60 p-4">
                          <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                            <span className="inline-flex items-center gap-2">
                              <MapPinIcon className="h-4 w-4 text-slate-400" />
                              {formatJobLocation(job.location)}
                            </span>
                            <span className="inline-flex items-center gap-2">
                              <CurrencyRupeeIcon className="h-4 w-4 text-slate-400" />
                              {formatJobSalary(job.salary)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="chip">{formatPostedDate(job.createdAt)}</span>
                        {skills.slice(0, 4).map((skill) => (
                          <span key={`${job._id}-${skill}`} className="chip">
                            {skill}
                          </span>
                        ))}
                        {skills.length === 0 && <span className="chip">Skills not specified</span>}
                      </div>

                      <div className="mt-6 flex flex-wrap gap-3">
                        <Link to={`/jobs/${job._id}`} className="secondary-btn">
                          View details
                        </Link>
                        {user ? (
                          <Link to={`/apply/${job._id}`} className="primary-btn">
                            Apply now
                          </Link>
                        ) : (
                          <Link to="/login" className="primary-btn">
                            Sign in to apply
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">
                <h3 className="text-2xl font-bold text-white">Nothing matched this search yet</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  Reset a few filters or broaden the company and location fields to surface more roles.
                </p>
                <button type="button" onClick={clearFilters} className="secondary-btn mt-6">
                  Reset search
                </button>
              </div>
            )}

            <div className="surface-card-strong rounded-[28px] p-6">
              <h3 className="text-xl font-bold text-white">Keep your momentum</h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                Save promising roles as you browse, then return to your shortlist instead of trying to remember where you saw them.
              </p>
              <Link
                to={user ? '/jobseeker/saved-jobs' : '/register'}
                className="mt-5 inline-flex items-center gap-2 font-semibold text-teal-300 transition hover:text-teal-800"
              >
                {user ? 'Open saved jobs' : 'Create an account'}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default BrowseJobs;
