import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import {
  ArrowRightIcon,
  BookmarkIcon,
  BuildingOffice2Icon,
  CurrencyRupeeIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  SparklesIcon,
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
  location: '',
  company: '',
  category: 'All',
  minSalary: '',
  maxSalary: '',
};

function Home() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [debouncedFilters, setDebouncedFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(false);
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
      if (debouncedFilters.location) params.append('location', debouncedFilters.location);
      if (debouncedFilters.company) params.append('company', debouncedFilters.company);
      if (debouncedFilters.category !== 'All') params.append('category', debouncedFilters.category);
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

  const handleSaveJob = async (id) => {
    if (!user) {
      toast.warning('Please login first');
      return;
    }

    try {
      setSavingJobId(id);
      const res = await axios.post(`/api/jobs/${id}/save`);
      toast.success(res.data.message);
    } catch (err) {
      toast.error('Save failed');
    } finally {
      setSavingJobId(null);
    }
  };

  const handleChange = (event) => {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const clearFilters = () => {
    setFilters(defaultFilters);
  };

  const activeFilterCount = Object.entries(filters).reduce((count, [key, value]) => {
    if (key === 'category') return count + (value !== 'All' ? 1 : 0);
    return count + (value ? 1 : 0);
  }, 0);

  const remoteFriendlyJobs = jobs.filter((job) => formatJobLocation(job.location).toLowerCase().includes('remote')).length;
  const visibleCategories = new Set(jobs.map((job) => job.category).filter(Boolean)).size;
  const featuredSkills = Array.from(
    new Set(
      jobs.flatMap((job) => getJobSkills(job.skills))
    )
  ).slice(0, 4);
  const isDashboardMode = Boolean(user);

  return (
    <div className="page-shell">
      <div className="content-shell space-y-8">
        <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <div className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
            <div className="absolute -left-10 top-10 h-32 w-32 rounded-full bg-teal-200/70 blur-3xl" />
            <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-orange-200/70 blur-3xl" />

            <div className="relative z-10">
              <span className="hero-badge">
                <SparklesIcon className="h-4 w-4" />
                {isDashboardMode ? `Welcome back, ${user.name.split(' ')[0]}` : 'Smarter search, calmer interface'}
              </span>

              <h1 className="section-heading mt-6 max-w-4xl">
                {isDashboardMode
                  ? 'Your next application is one organized step away.'
                  : 'Find a role that fits the way you actually want to work.'}
              </h1>

              <p className="section-copy mt-5 max-w-2xl text-base sm:text-lg">
                {isDashboardMode
                  ? 'Browse fresh roles, save the strongest matches, and keep your search focused from one clean dashboard.'
                  : 'Search, compare, and explore openings with clearer filters, stronger hierarchy, and less visual noise.'}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/jobs" className="primary-btn">
                  <MagnifyingGlassIcon className="h-5 w-5" />
                  Explore open roles
                </Link>
                {isDashboardMode ? (
                  <Link to="/jobseeker/applications" className="secondary-btn">
                    Track my applications
                  </Link>
                ) : (
                  <Link to="/register" className="secondary-btn">
                    Create your account
                  </Link>
                )}
              </div>

              <div className="mt-10 grid gap-4 md:grid-cols-3">
                <div className="stat-card">
                  <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Open roles</div>
                  <div className="mt-3 text-4xl font-bold text-white">{jobs.length}</div>
                  <p className="mt-2 text-sm text-slate-400">Live results after your current filters.</p>
                </div>

                <div className="stat-card">
                  <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Remote friendly</div>
                  <div className="mt-3 text-4xl font-bold text-white">{remoteFriendlyJobs}</div>
                  <p className="mt-2 text-sm text-slate-400">Roles already signaling flexible work options.</p>
                </div>

                <div className="stat-card">
                  <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Categories</div>
                  <div className="mt-3 text-4xl font-bold text-white">{visibleCategories || 0}</div>
                  <p className="mt-2 text-sm text-slate-400">Distinct job areas available in this result set.</p>
                </div>
              </div>
            </div>
          </div>

          <aside className="surface-card-strong relative overflow-hidden p-6 sm:p-8">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 via-orange-400 to-amber-300" />
            <div className="space-y-6">
              <div>
                <span className="soft-badge">Today on JobPortal</span>
                <h2 className="mt-4 text-3xl font-bold text-white">
                  {isDashboardMode ? 'Stay focused' : 'Search with more signal'}
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {isDashboardMode
                    ? 'Use the refreshed layout to move from discovery to saving and applying without losing your place.'
                    : 'The new structure keeps filters, job information, and next actions visible at the right moment.'}
                </p>
              </div>

              <div className="grid gap-3">
                {(featuredSkills.length > 0 ? featuredSkills : ['React', 'Operations', 'Finance', 'Design']).map((skill) => (
                  <div key={skill} className="rounded-[22px] border border-white/10 bg-slate-900/60 px-4 py-4 shadow-sm">
                    <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Trending skill</div>
                    <div className="mt-2 text-lg font-semibold text-slate-100">{skill}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-[26px] bg-slate-800 p-6 text-slate-100">
                <h3 className="text-xl font-bold">Quick next step</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">
                  {isDashboardMode
                    ? 'Use save on any interesting role so you can compare strong options later without starting over.'
                    : 'Create an account to unlock saved jobs, applications tracking, and role-based dashboards.'}
                </p>
                <Link
                  to={isDashboardMode ? '/jobseeker/saved-jobs' : '/register'}
                  className="mt-5 inline-flex items-center gap-2 font-semibold text-teal-300 transition hover:text-teal-200"
                >
                  {isDashboardMode ? 'Go to saved jobs' : 'Start with a new account'}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </aside>
        </section>

        <section className="surface-card-strong p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="soft-badge">Search controls</span>
              <h2 className="mt-4 text-3xl font-bold text-white">Refine your results faster</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
                Filters now sit in one calm panel, with category shortcuts and cleaner spacing for quicker scanning.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="soft-badge">{jobs.length} results</div>
              <div className="soft-badge">{activeFilterCount} active filters</div>
              <button type="button" onClick={clearFilters} className="ghost-btn">
                Clear filters
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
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

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className="field-shell">
              <label className="field-label" htmlFor="home-search">
                Search by title or keyword
              </label>
              <input
                id="home-search"
                type="text"
                name="search"
                placeholder="Frontend developer, analyst, designer..."
                value={filters.search}
                onChange={handleChange}
                className="px-4 py-3"
              />
            </div>

            <div className="field-shell">
              <label className="field-label" htmlFor="home-location">
                Preferred location
              </label>
              <input
                id="home-location"
                type="text"
                name="location"
                placeholder="Bangalore, Remote, Hyderabad..."
                value={filters.location}
                onChange={handleChange}
                className="px-4 py-3"
              />
            </div>

            <div className="field-shell">
              <label className="field-label" htmlFor="home-company">
                Company
              </label>
              <input
                id="home-company"
                type="text"
                name="company"
                placeholder="Search by company"
                value={filters.company}
                onChange={handleChange}
                className="px-4 py-3"
              />
            </div>

            <div className="field-shell">
              <label className="field-label" htmlFor="home-min-salary">
                Minimum salary
              </label>
              <input
                id="home-min-salary"
                type="number"
                name="minSalary"
                placeholder="Minimum salary"
                value={filters.minSalary}
                onChange={handleChange}
                className="px-4 py-3"
              />
            </div>

            <div className="field-shell">
              <label className="field-label" htmlFor="home-max-salary">
                Maximum salary
              </label>
              <input
                id="home-max-salary"
                type="number"
                name="maxSalary"
                placeholder="Maximum salary"
                value={filters.maxSalary}
                onChange={handleChange}
                className="px-4 py-3"
              />
            </div>

            <div className="field-shell">
              <label className="field-label" htmlFor="home-category">
                Category
              </label>
              <select
                id="home-category"
                name="category"
                value={filters.category}
                onChange={handleChange}
                className="px-4 py-3"
              >
                {CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="soft-badge">Open positions</span>
              <h2 className="mt-4 text-3xl font-bold text-white">Roles worth a closer look</h2>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                Cards now surface the details people usually scan for first: company, location, pay range, timing, and skills.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={`loading-card-${index}`}
                  className="surface-card-strong loading-pulse rounded-[28px] p-6"
                >
                  <div className="h-4 w-24 rounded-full bg-slate-700" />
                  <div className="mt-5 h-8 w-3/4 rounded-full bg-slate-700" />
                  <div className="mt-3 h-4 w-1/2 rounded-full bg-slate-700" />
                  <div className="mt-6 space-y-3">
                    <div className="h-4 rounded-full bg-slate-700" />
                    <div className="h-4 rounded-full bg-slate-700" />
                    <div className="h-4 w-5/6 rounded-full bg-slate-700" />
                  </div>
                </div>
              ))}
            </div>
          ) : jobs.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {jobs.map((job) => {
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
                      {getJobDescriptionPreview(job.description)}
                    </p>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-[22px] bg-slate-900/60 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                          <MapPinIcon className="h-4 w-4" />
                          Location
                        </div>
                        <div className="mt-2 text-sm font-semibold text-slate-200">
                          {formatJobLocation(job.location)}
                        </div>
                      </div>

                      <div className="rounded-[22px] bg-slate-900/60 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                          <CurrencyRupeeIcon className="h-4 w-4" />
                          Salary
                        </div>
                        <div className="mt-2 text-sm font-semibold text-slate-200">
                          {formatJobSalary(job.salary)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <span className="chip">{formatPostedDate(job.createdAt)}</span>
                      {skills.slice(0, 3).map((skill) => (
                        <span key={`${job._id}-${skill}`} className="chip">
                          {skill}
                        </span>
                      ))}
                      {skills.length === 0 && <span className="chip">Skills not specified</span>}
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link to={`/jobs/${job._id}`} className="secondary-btn">
                        View role
                      </Link>
                      {isDashboardMode ? (
                        <Link to={`/apply/${job._id}`} className="primary-btn">
                          Apply now
                        </Link>
                      ) : (
                        <Link to="/register" className="primary-btn">
                          Create account to apply
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <h3 className="text-2xl font-bold text-white">No jobs matched these filters</h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                Try broadening location, salary, or category to uncover more opportunities.
              </p>
              <button type="button" onClick={clearFilters} className="secondary-btn mt-6">
                Reset search
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Home;
