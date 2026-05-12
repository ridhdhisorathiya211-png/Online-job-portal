const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Job = require('../models/Job');
const User = require('../models/User');
const Application = require('../models/Application');

router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const now = new Date();
    const totalUsers = await User.countDocuments();
    const jobSeekers = await User.countDocuments({ role: 'jobseeker' });
    const recruiters = await User.countDocuments({ role: 'employer' });
    const activeUsers = await User.countDocuments({ isActive: true });
    const inactiveUsers = await User.countDocuments({ isActive: false });
    const fraudUsers = await User.countDocuments({ isFraudulent: true });

    const totalJobs = await Job.countDocuments();
    const pendingJobs = await Job.countDocuments({ status: { $ne: 'active' } });
    const activeJobs = await Job.countDocuments({
      status: 'active',
      $or: [{ applicationDeadline: { $exists: false } }, { applicationDeadline: null }, { applicationDeadline: { $gte: now } }]
    });
    const expiredJobs = await Job.countDocuments({
      $or: [{ status: 'closed' }, { applicationDeadline: { $lt: now } }]
    });
    const spamJobs = await Job.countDocuments({ isSpam: true });

    const totalApplications = await Application.countDocuments();
    const totalHires = await Application.countDocuments({
      status: { $in: ['Selected', 'Hired'] }
    });

    const groupedStatuses = await Application.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const applicationReport = {
      Applied: 0,
      Shortlisted: 0,
      Rejected: 0,
      'Interview Scheduled': 0,
      Selected: 0,
      Hired: 0
    };

    groupedStatuses.forEach((item) => {
      if (item._id && applicationReport[item._id] !== undefined) {
        applicationReport[item._id] = item.count;
      }
    });

    const recentApplications = await Application.find()
      .populate('job', 'title company')
      .populate('applicant', 'name email')
      .sort('-appliedAt')
      .limit(5);

    res.json({
      totalUsers,
      jobSeekers,
      recruiters,
      activeUsers,
      inactiveUsers,
      fraudUsers,
      totalJobs,
      pendingJobs,
      activeJobs,
      expiredJobs,
      spamJobs,
      totalApplications,
      totalHires,
      securityAlerts: fraudUsers + spamJobs,
      applicationReport,
      recentApplications: recentApplications.map((application) => ({
        _id: application._id,
        status: application.status,
        appliedAt: application.appliedAt,
        applicantName: application.applicant?.name || 'Unknown Applicant',
        applicantEmail: application.applicant?.email || 'N/A',
        jobTitle: application.job?.title || 'Unknown Job',
        company: application.job?.company || 'Unknown Company'
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

module.exports = router;
