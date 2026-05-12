import React, { useEffect, useState } from 'react';

export const JOB_CATEGORIES = ['IT', 'Finance', 'Marketing', 'Sales', 'HR', 'Engineering', 'Healthcare', 'Education', 'Other'];

function JobForm({
  initialData = {},
  onSubmit,
  loading = false,
  submitLabel = 'Submit Job',
}) {
  const [jobData, setJobData] = useState({
    title: '',
    company: '',
    location: '',
    description: '',
    category: 'IT',
    salary: '',
    skills: '',
  });

  useEffect(() => {
    setJobData((current) => ({
      ...current,
      ...initialData,
      category: initialData?.category || current.category,
    }));
  }, [initialData]);

  const handleChange = (event) => {
    setJobData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(jobData);
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="field-shell md:col-span-2">
          <label className="field-label" htmlFor="job-form-title">
            Job title
          </label>
          <input
            id="job-form-title"
            type="text"
            name="title"
            value={jobData.title}
            onChange={handleChange}
            placeholder="Senior Frontend Engineer"
            className="px-4 py-3"
            required
          />
        </div>

        <div className="field-shell">
          <label className="field-label" htmlFor="job-form-company">
            Company
          </label>
          <input
            id="job-form-company"
            type="text"
            name="company"
            value={jobData.company}
            onChange={handleChange}
            placeholder="Acme Labs"
            className="px-4 py-3"
            required
          />
        </div>

        <div className="field-shell">
          <label className="field-label" htmlFor="job-form-location">
            Location
          </label>
          <input
            id="job-form-location"
            type="text"
            name="location"
            value={jobData.location}
            onChange={handleChange}
            placeholder="Remote / Bengaluru / Mumbai"
            className="px-4 py-3"
            required
          />
        </div>

        <div className="field-shell">
          <label className="field-label" htmlFor="job-form-category">
            Category
          </label>
          <select
            id="job-form-category"
            name="category"
            value={jobData.category}
            onChange={handleChange}
            className="px-4 py-3"
            required
          >
            {JOB_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="field-shell">
          <label className="field-label" htmlFor="job-form-salary">
            Salary range
          </label>
          <input
            id="job-form-salary"
            type="text"
            name="salary"
            value={jobData.salary}
            onChange={handleChange}
            placeholder="8 LPA - 14 LPA or 60000 - 90000"
            className="px-4 py-3"
            required
          />
        </div>
      </div>

      <div className="field-shell">
        <label className="field-label" htmlFor="job-form-skills">
          Required skills
        </label>
        <input
          id="job-form-skills"
          type="text"
          name="skills"
          value={jobData.skills}
          onChange={handleChange}
          placeholder="React, TypeScript, API integration, communication"
          className="px-4 py-3"
        />
        <p className="field-hint">Use commas to separate skills so they display cleanly on job cards.</p>
      </div>

      <div className="field-shell">
        <label className="field-label" htmlFor="job-form-description">
          Description
        </label>
        <textarea
          id="job-form-description"
          name="description"
          value={jobData.description}
          onChange={handleChange}
          placeholder="Describe responsibilities, outcomes, team context, and what success looks like in this role."
          className="min-h-[220px] px-4 py-3"
          rows="8"
          required
        />
      </div>

      <button type="submit" disabled={loading} className="primary-btn w-full sm:w-auto">
        {loading ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}

export default JobForm;
