const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Job = require('../models/Job');

router.use(protect, authorize('admin'));

const isExpiredJob = (job) => {
  if (job.status === 'closed') {
    return true;
  }

  if (!job.applicationDeadline) {
    return false;
  }

  return new Date(job.applicationDeadline) < new Date();
};

const toAdminJob = (job) => ({
  ...job.toObject(),
  postedBy: job.employer ? { _id: job.employer._id, name: job.employer.name, email: job.employer.email } : null,
  location:
    typeof job.location === 'string'
      ? job.location
      : job.location?.city || job.location?.state || job.location?.country || 'Remote',
  isExpired: isExpiredJob(job)
});

router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().populate('employer', 'name email').sort('-createdAt');
    res.json(jobs.map(toAdminJob));
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.get('/pending', async (req, res) => {
  try {
    const pendingJobs = await Job.find({ status: { $ne: 'active' } })
      .populate('employer', 'name email')
      .sort('-createdAt');

    res.json(pendingJobs.map(toAdminJob));
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.patch('/:id/approve', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    job.status = 'active';
    await job.save();

    res.json({ message: 'Job approved successfully', job });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.patch('/:id/reject', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    job.status = 'closed';
    await job.save();

    res.json({ message: 'Job rejected successfully', job });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['active', 'closed', 'draft'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${allowedStatuses.join(', ')}`
      });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    job.status = status;
    await job.save();

    res.json({ message: 'Job status updated successfully', job });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.patch('/:id/spam', async (req, res) => {
  try {
    const { isSpam, moderationNote = '' } = req.body;

    if (typeof isSpam !== 'boolean') {
      return res.status(400).json({ message: 'isSpam must be a boolean value' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    job.isSpam = isSpam;
    job.moderationNote = moderationNote;

    if (isSpam) {
      job.status = 'closed';
    }

    await job.save();

    res.json({ message: 'Job spam status updated successfully', job });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    await job.deleteOne();
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

module.exports = router;
