import React from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function JobTable({ jobs, onJobDeleted, moderation = false, onJobApproved, onJobRejected }) {
  const navigate = useNavigate();

  const handleDelete = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;

    try {
      await axios.delete(`/api/admin/jobs/${jobId}`);
      toast.success('Job deleted successfully.');
      onJobDeleted(jobId);
    } catch (error) {
      toast.error('Failed to delete job.');
      console.error(error);
    }
  };

  const handleEdit = (jobId) => {
    navigate(`/admin/jobs/edit/${jobId}`);
  };

  const handleApprove = async (jobId) => {
    try {
      await axios.patch(`/api/admin/jobs/${jobId}/approve`);
      toast.success('Job approved successfully.');
      onJobApproved(jobId);
    } catch (error) {
      toast.error('Failed to approve job.');
      console.error(error);
    }
  };

  const handleReject = async (jobId) => {
    try {
      await axios.patch(`/api/admin/jobs/${jobId}/reject`);
      toast.success('Job rejected successfully.');
      onJobRejected(jobId);
    } catch (error) {
      toast.error('Failed to reject job.');
      console.error(error);
    }
  };

  if (!jobs || jobs.length === 0) {
    return <div className="empty-state mt-4">No jobs found.</div>;
  }

  return (
    <div className="surface-card-strong mt-4 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/60 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Company</th>
              <th className="px-6 py-4">Location</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Posted By</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-slate-900/60">
            {jobs.map((job) => (
              <tr key={job._id} className="border-b border-slate-800/80 text-sm text-slate-400">
                <td className="px-6 py-5 font-semibold text-slate-100">{job.title}</td>
                <td className="px-6 py-5">{job.company}</td>
                <td className="px-6 py-5">{typeof job.location === 'object' ? job.location?.city || 'Remote' : job.location}</td>
                <td className="px-6 py-5">{job.category || 'N/A'}</td>
                <td className="px-6 py-5">{job.postedBy?.name || 'N/A'}</td>
                <td className="px-6 py-5">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleEdit(job._id)}
                      className="rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:border-amber-300 hover:bg-amber-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(job._id)}
                      className="rounded-full border border-red-700/50 bg-red-900/40 px-3 py-2 text-xs font-semibold text-red-300 transition hover:border-red-300 hover:bg-red-100"
                    >
                      Delete
                    </button>
                    {moderation && (
                      <>
                        <button
                          onClick={() => handleApprove(job._id)}
                          className="rounded-full border border-emerald-700/50 bg-emerald-900/40 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:border-emerald-300 hover:bg-emerald-100"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(job._id)}
                          className="rounded-full border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-300 hover:bg-slate-700"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default JobTable;
