const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Interview = require('../models/Interview');
const Job = require('../models/Job');

router.post('/schedule', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const { jobId, applicantId, date, time, mode = 'online', notes, location } = req.body;

    if (!jobId || !applicantId || !date || !time) {
      return res.status(400).json({ message: 'jobId, applicantId, date, and time are required' });
    }

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (req.user.role !== 'admin' && job.employer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to schedule interview for this job' });
    }

    const interview = await Interview.create({
      job: jobId,
      applicant: applicantId,
      recruiter: req.user.id,
      date,
      time,
      mode: String(mode).toLowerCase() === 'offline' ? 'offline' : 'online',
      location: location || '',
      notes: notes || '',
      status: 'scheduled'
    });

    res.status(201).json(interview);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

router.get('/recruiter', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { recruiter: req.user.id };
    const interviews = await Interview.find(query)
      .populate('job', 'title')
      .populate('applicant', 'name email');

    res.json(interviews);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

router.get('/applicant', protect, async (req, res) => {
  try {
    const interviews = await Interview.find({ applicant: req.user.id })
      .populate('job', 'title')
      .populate('recruiter', 'name email');

    res.json(interviews);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

router.patch('/:id', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ message: 'Interview not found' });

    if (req.user.role !== 'admin' && interview.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { status, date, time, notes, location, mode } = req.body;
    if (status) interview.status = status;
    if (date) interview.date = date;
    if (time) interview.time = time;
    if (notes) interview.notes = notes;
    if (location) interview.location = location;
    if (mode) interview.mode = String(mode).toLowerCase() === 'offline' ? 'offline' : 'online';

    await interview.save();
    res.json(interview);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

router.delete('/:id', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ message: 'Interview not found' });

    if (req.user.role !== 'admin' && interview.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await interview.deleteOne();
    res.json({ message: 'Interview deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

module.exports = router;
