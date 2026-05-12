const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Job = require('../models/Job');

router.get('/', protect, authorize('jobseeker', 'admin'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('savedJobs');
    res.json(user?.savedJobs || []);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.post('/save/:jobId', protect, authorize('jobseeker', 'admin'), async (req, res) => {
  try {
    const { jobId } = req.params;
    const user = await User.findById(req.user.id);
    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const exists = user.savedJobs.some((savedId) => savedId.toString() === jobId);
    if (!exists) {
      user.savedJobs.push(jobId);
      await user.save();
    }

    res.json({ message: 'Job saved successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.delete('/save/:jobId', protect, authorize('jobseeker', 'admin'), async (req, res) => {
  try {
    const { jobId } = req.params;
    const user = await User.findById(req.user.id);

    user.savedJobs = user.savedJobs.filter((savedJob) => savedJob.toString() !== jobId);
    await user.save();

    res.json({ message: 'Job removed from saved list' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

module.exports = router;
