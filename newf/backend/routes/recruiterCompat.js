const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Job = require('../models/Job');
const Application = require('../models/Application');

router.use(protect, authorize('employer', 'admin'));

router.get('/jobs/:jobId', async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId).populate('employer', 'name email');
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (req.user.role !== 'admin' && job.employer._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

router.post('/jobs/:jobId/applicants/:applicantId/schedule-interview', async (req, res) => {
  try {
    const { jobId, applicantId } = req.params;
    const { date, time, mode, location } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (req.user.role !== 'admin' && job.employer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const application = await Application.findOne({ job: jobId, applicant: applicantId });
    if (!application) {
      return res.status(404).json({ message: 'Application not found for this applicant' });
    }

    application.interview = {
      scheduled: true,
      date,
      time,
      location: location || '',
      type: String(mode || '').toLowerCase() === 'online' ? 'video' : 'in-person',
      notes: ''
    };
    application.status = 'Interview Scheduled';
    await application.save();

    res.json({ message: 'Interview scheduled successfully', application });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

router.get('/hired-candidates', async (req, res) => {
  try {
    const query = { status: { $in: ['Selected', 'Hired'] } };
    if (req.user.role !== 'admin') {
      query.employer = req.user.id;
    }

    const applications = await Application.find(query)
      .populate('job', 'title company')
      .populate('applicant', 'name email profile resume')
      .sort('-updatedAt');

    const payload = applications.map((app) => ({
      _id: app._id,
      applicantId: app.applicant?._id,
      name: app.applicant?.name || 'Unknown Candidate',
      email: app.applicant?.email || 'N/A',
      phone: app.applicant?.profile?.phone || '',
      resume: app.resume || app.applicant?.profile?.resume || app.applicant?.resume || '',
      jobTitle: app.job?.title || 'Unknown Job',
      company: app.job?.company || 'Unknown Company',
      hiredAt: app.updatedAt,
      status: app.status === 'Hired' ? 'Selected' : app.status,
      interview: app.interview,
    }));

    res.json(payload);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

module.exports = router;
