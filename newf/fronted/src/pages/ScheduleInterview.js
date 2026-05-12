import React, { useState } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { CalendarDaysIcon } from '@heroicons/react/24/outline';

function ScheduleInterview({ applicationId, onSuccess, onClose }) {
  const [interviewData, setInterviewData] = useState({
    date: '',
    time: '',
    mode: 'online',
    location: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setInterviewData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!interviewData.date || !interviewData.time) {
      toast.error('Please select both date and time.');
      return;
    }

    setLoading(true);

    try {
      await axios.patch(`/api/applications/${applicationId}/interview`, interviewData);
      toast.success('Interview scheduled successfully!');
      onSuccess && onSuccess();
      setInterviewData({
        date: '',
        time: '',
        mode: 'online',
        location: '',
      });
    } catch (error) {
      toast.error('Failed to schedule interview.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pr-10">
        <span className="soft-badge">
          <CalendarDaysIcon className="h-4 w-4" />
          Interview setup
        </span>
        <h2 className="mt-4 text-2xl font-bold text-white">Schedule interview</h2>
        <p className="mt-2 text-sm leading-7 text-slate-400">
          Pick the date, time, and format so the candidate can move into the next step clearly.
        </p>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="ghost-btn px-4 py-2 text-sm"
        >
          Close
        </button>
      )}

      <form onSubmit={handleSubmit} className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="field-shell">
            <label className="field-label" htmlFor="interview-date">
              Interview date
            </label>
            <input
              id="interview-date"
              type="date"
              name="date"
              value={interviewData.date}
              onChange={handleChange}
              className="px-4 py-3"
              required
            />
          </div>

          <div className="field-shell">
            <label className="field-label" htmlFor="interview-time">
              Interview time
            </label>
            <input
              id="interview-time"
              type="time"
              name="time"
              value={interviewData.time}
              onChange={handleChange}
              className="px-4 py-3"
              required
            />
          </div>
        </div>

        <div className="field-shell">
          <label className="field-label" htmlFor="interview-mode">
            Mode
          </label>
          <select
            id="interview-mode"
            name="mode"
            value={interviewData.mode}
            onChange={handleChange}
            className="px-4 py-3"
          >
            <option value="online">Online</option>
            <option value="offline">Offline</option>
          </select>
        </div>

        {interviewData.mode === 'offline' && (
          <div className="field-shell">
            <label className="field-label" htmlFor="interview-location">
              Location
            </label>
            <input
              id="interview-location"
              type="text"
              name="location"
              value={interviewData.location}
              onChange={handleChange}
              placeholder="Office address or meeting point"
              className="px-4 py-3"
            />
          </div>
        )}

        <button type="submit" disabled={loading} className="primary-btn w-full">
          {loading ? 'Scheduling...' : 'Schedule interview'}
        </button>
      </form>
    </div>
  );
}

export default ScheduleInterview;
