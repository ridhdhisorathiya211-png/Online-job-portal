const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  applyForJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  scheduleInterview,
  getApplication
} = require('../controllers/applicationController');

router.post(
  '/:jobId',
  protect,
  authorize('jobseeker'),
  upload.single('resume'),
  applyForJob
);

// Array response for current frontend implementation
router.get('/my', protect, async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user.id })
      .populate('job', 'title company location type salary')
      .populate('employer', 'name profile.companyName')
      .sort('-appliedAt');

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// Object response for backward compatibility
router.get('/my-applications', protect, getMyApplications);
router.get('/job/:jobId', protect, authorize('employer', 'admin'), getJobApplications);
router.put('/:id/status', protect, authorize('employer', 'admin'), updateApplicationStatus);
router.patch('/:id/interview', protect, authorize('employer', 'admin'), scheduleInterview);
router.get('/:id', protect, getApplication);

module.exports = router;
