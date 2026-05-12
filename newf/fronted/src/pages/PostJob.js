import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { BriefcaseIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { createJob } from '../api/api';
import JobForm from '../components/Layout/JobForm';

function PostJob() {
  const [loading, setLoading] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const handleSubmit = async (jobData) => {
    setLoading(true);

    try {
      await createJob(jobData);
      toast.success('Job posted successfully!');
      setFormKey((current) => current + 1);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post job.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="content-shell space-y-8">
        <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-12 top-0 h-52 w-52 rounded-full bg-orange-200/70 blur-3xl" />
          <div className="absolute left-0 top-10 h-40 w-40 rounded-full bg-teal-200/60 blur-3xl" />

          <div className="relative z-10">
            <span className="hero-badge">
              <SparklesIcon className="h-4 w-4" />
              Employer publishing
            </span>
            <h1 className="section-heading mt-6">Create a job post that feels credible, clear, and easy to scan.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              The posting form is now cleaner and more structured, helping employers enter better role information without feeling slowed down.
            </p>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="surface-card-strong p-6 sm:p-8">
            <JobForm key={formKey} onSubmit={handleSubmit} loading={loading} submitLabel="Post job" />
          </div>

          <aside className="surface-card-strong h-fit p-6 xl:sticky xl:top-28">
            <div className="rounded-2xl bg-teal-900/40 p-3 text-teal-300 w-fit">
              <BriefcaseIcon className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-2xl font-bold text-white">Before you publish</h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-slate-400">
              <p>Use a specific title instead of a generic one so the role shows up in better searches.</p>
              <p>List the most important skills first. Candidates often scan those before reading the full description.</p>
              <p>Clear salary and location details make the listing feel more trustworthy and reduce mismatched applications.</p>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}

export default PostJob;
