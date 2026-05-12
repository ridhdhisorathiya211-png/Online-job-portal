import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PencilSquareIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { getJob, updateJob } from '../api/api';
import { useAuth } from '../context/AuthContext';
import JobForm from '../components/Layout/JobForm';

function EditJob() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [jobData, setJobData] = useState({
    title: '',
    company: '',
    location: '',
    description: '',
    category: 'IT',
    salary: '',
    skills: '',
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchJob();
  }, []);

  const fetchJob = async () => {
    try {
      const res = await getJob(jobId);
      setJobData({
        title: res.data?.title || '',
        company: res.data?.company || '',
        location: typeof res.data?.location === 'object' ? res.data.location?.city || '' : res.data?.location || '',
        description: res.data?.description || '',
        category: res.data?.category || 'IT',
        salary:
          typeof res.data?.salary === 'object'
            ? `${res.data.salary?.min || ''}${res.data.salary?.max ? ` - ${res.data.salary.max}` : ''}`
            : res.data?.salary || '',
        skills: (res.data?.skills || []).join(', '),
      });
    } catch (error) {
      toast.error('Failed to fetch job details.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (payload) => {
    setUpdating(true);

    try {
      await updateJob(jobId, payload);
      toast.success('Job updated successfully!');
      navigate(user?.role === 'admin' ? '/admin/all-jobs' : '/employer/manage-jobs');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update job.');
      console.error(error);
    } finally {
      setUpdating(false);
    }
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

  return (
    <div className="page-shell">
      <div className="content-shell space-y-8">
        <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-12 top-0 h-52 w-52 rounded-full bg-orange-200/70 blur-3xl" />
          <div className="absolute left-0 top-10 h-40 w-40 rounded-full bg-teal-200/60 blur-3xl" />

          <div className="relative z-10">
            <span className="hero-badge">
              <SparklesIcon className="h-4 w-4" />
              Job refinement
            </span>
            <h1 className="section-heading mt-6">Update the listing without losing the clean structure.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              Edit details, improve clarity, and keep the role attractive for both candidates and moderation review.
            </p>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="surface-card-strong p-6 sm:p-8">
            <JobForm initialData={jobData} onSubmit={handleSubmit} loading={updating} submitLabel="Update job" />
          </div>

          <aside className="surface-card-strong h-fit p-6 xl:sticky xl:top-28">
            <div className="rounded-2xl bg-orange-900/40 p-3 text-orange-300 w-fit">
              <PencilSquareIcon className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-2xl font-bold text-white">Editing notes</h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-slate-400">
              <p>Stronger descriptions usually improve applicant quality more than adding extra buzzwords.</p>
              <p>Keep location and salary current so candidate expectations stay aligned.</p>
              <p>Small clarity improvements here make the full job card and detail page work better everywhere else in the app.</p>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}

export default EditJob;
