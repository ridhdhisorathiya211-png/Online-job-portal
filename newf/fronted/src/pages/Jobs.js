import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

function Jobs() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await axios.get('/api/jobs');
        setJobs(res.data.jobs || []);
      } catch (err) {
        toast.error('Failed to load jobs');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const applyJob = async (jobId) => {
    try {
      await axios.post(`/api/applications/${jobId}`);
      toast.success('Applied successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error applying');
    }
  };

  const saveJob = async (jobId) => {
    try {
      await axios.post(`/api/jobs/${jobId}/save`);
      toast.success('Saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving job');
    }
  };

  const deleteJob = async (jobId) => {
    try {
      await axios.delete(`/api/jobs/${jobId}`);
      setJobs((prev) => prev.filter((job) => job._id !== jobId));
      toast.success('Job deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <p className="text-center mt-10">Loading jobs...</p>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        {user?.role === 'admin' && 'All Jobs (Admin Panel)'}
        {user?.role === 'employer' && 'My Posted Jobs'}
        {user?.role === 'jobseeker' && 'Available Jobs'}
      </h1>

      <div className="grid gap-6">
        {jobs.map((job) => {
          const ownerId = job?.employer?._id || job?.employer || job?.createdBy;
          const isOwner = String(ownerId) === String(user?.id);

          return (
            <div key={job._id} className="p-5 bg-slate-900 rounded-xl shadow border">
              <h2 className="text-xl font-semibold">{job.title}</h2>
              <p className="text-gray-600">{job.company}</p>
              <p className="text-sm text-gray-500">
                {typeof job.location === 'string' ? job.location : job.location?.city || 'Remote'} | {job.category}
              </p>

              <div className="mt-4 flex gap-3 flex-wrap">
                {user?.role === 'jobseeker' && (
                  <>
                    <button onClick={() => applyJob(job._id)} className="bg-indigo-600 text-white px-4 py-1 rounded">
                      Apply
                    </button>

                    <button onClick={() => saveJob(job._id)} className="bg-pink-500 text-white px-4 py-1 rounded">
                      Save
                    </button>
                  </>
                )}

                {user?.role === 'employer' && isOwner && (
                  <>
                    <button
                      onClick={() => navigate(`/employer/edit-job/${job._id}`)}
                      className="bg-yellow-500 text-white px-4 py-1 rounded"
                    >
                      Edit
                    </button>

                    <button onClick={() => deleteJob(job._id)} className="bg-red-600 text-white px-4 py-1 rounded">
                      Delete
                    </button>
                  </>
                )}

                {user?.role === 'admin' && (
                  <button onClick={() => deleteJob(job._id)} className="bg-red-700 text-white px-4 py-1 rounded">
                    Delete Job
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Jobs;
