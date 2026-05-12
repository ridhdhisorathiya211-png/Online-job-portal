import api from '../services/api';

export const createJob = (jobData) => api.post('/jobs', jobData);
export const deleteJob = (jobId) => api.delete(`/jobs/${jobId}`);
export const updateJob = (jobId, jobData) => api.put(`/jobs/${jobId}`, jobData);

export const getMyPostedJobs = async () => {
  const res = await api.get('/jobs/employer/my-jobs');
  return { ...res, data: res.data.jobs || [] };
};

export const getJob = async (jobId) => {
  const res = await api.get(`/jobs/${jobId}`);
  return { ...res, data: res.data.job || null };
};

export const getJobApplicants = async (jobId) => {
  const res = await api.get('/jobs/employer/my-jobs');
  const jobs = res.data.jobs || [];
  const job = jobs.find((item) => String(item._id) === String(jobId));

  const applicants = (job?.applicants || []).map((app) => ({
    _id: app._id,
    applicantId: app.applicant?._id || null,
    name: app.applicant?.name || 'Unknown',
    email: app.applicant?.email || 'N/A',
    phone: app.applicant?.profile?.phone || '',
    skills: app.applicant?.profile?.skills || [],
    resume: app.resume || app.applicant?.profile?.resume || '',
    status: app.status,
    appliedAt: app.appliedAt,
    interview: app.interview || null
  }));

  return { ...res, data: applicants };
};
