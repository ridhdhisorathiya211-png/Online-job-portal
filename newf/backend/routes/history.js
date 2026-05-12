const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Application = require('../models/Application');

// GET /api/hiring-history
router.get('/', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const query = { status: { $in: ['Selected', 'Hired'] } };
    if (req.user.role !== 'admin') {
      query.employer = req.user.id;
    }

    const hiredApplications = await Application.find(query)
      .populate('job', 'title company')
      .populate('applicant', 'name email profile resume')
      .sort('-updatedAt');

    const history = hiredApplications.map((application) => ({
      _id: application._id,
      applicantId: application.applicant?._id,
      name: application.applicant?.name || 'Unknown Candidate',
      email: application.applicant?.email || 'N/A',
      phone: application.applicant?.profile?.phone || '',
      resume: application.resume || application.applicant?.profile?.resume || application.applicant?.resume || '',
      jobTitle: application.job?.title || 'Unknown Job',
      company: application.job?.company || 'Unknown Company',
      hiredAt: application.updatedAt,
      status: application.status === 'Hired' ? 'Selected' : application.status,
      interview: application.interview || null
    }));

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

module.exports = router;
