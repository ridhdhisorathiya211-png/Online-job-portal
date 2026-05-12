import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

function JobCard({ job }) {
  const [saved, setSaved] = useState(job.isSaved || false);
  const [applied, setApplied] = useState(job.isApplied || false);

  const handleSaveJob = async () => {
    try {
      if (!saved) {
        await axios.post(`/api/jobs/save/${job._id}`);
        setSaved(true);
        toast.success('Job saved!');
      } else {
        await axios.delete(`/api/jobs/save/${job._id}`);
        setSaved(false);
        toast.info('Job removed from saved list.');
      }
    } catch (error) {
      toast.error('Failed to update saved status.');
      console.error(error);
    }
  };

  const handleApplyJob = async () => {
    try {
      await axios.post(`/api/jobs/apply/${job._id}`);
      setApplied(true);
      toast.success('Application submitted!');
    } catch (error) {
      toast.error('Failed to apply for job.');
      console.error(error);
    }
  };

  return (
    <div className="border p-5 rounded shadow hover:shadow-lg transition mb-4">
      <h2 className="text-xl font-bold">{job.title}</h2>
      <p className="text-gray-700">{job.company}</p>
      <p className="text-gray-500 text-sm">{typeof job.location === 'object' ? job.location?.city || 'Remote' : job.location}</p>
      <p className="text-gray-600 mt-2">{job.description}</p>

      <div className="flex mt-4 space-x-2">
        <button
          onClick={handleSaveJob}
          className={`px-3 py-1 rounded ${
            saved ? 'bg-yellow-500 text-white' : 'bg-gray-200 text-gray-800'
          } hover:opacity-80 transition`}
        >
          {saved ? 'Saved' : 'Save'}
        </button>

        <button
          onClick={handleApplyJob}
          disabled={applied}
          className={`px-3 py-1 rounded ${
            applied ? 'bg-green-400 text-white cursor-not-allowed' : 'bg-blue-900/400 text-white'
          } hover:opacity-80 transition`}
        >
          {applied ? 'Applied' : 'Apply'}
        </button>
      </div>
    </div>
  );
}

export default JobCard;