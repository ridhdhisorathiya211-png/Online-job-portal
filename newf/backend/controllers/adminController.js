const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

exports.getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();
    const totalHires = await Application.countDocuments({ status: { $in: ['Selected', 'Hired'] } });
    const activeJobs = await Job.countDocuments({
      status: 'active',
      $or: [{ applicationDeadline: { $exists: false } }, { applicationDeadline: null }, { applicationDeadline: { $gte: now } }]
    });
    const expiredJobs = await Job.countDocuments({
      $or: [{ status: 'closed' }, { applicationDeadline: { $lt: now } }]
    });
    const blockedUsers = await User.countDocuments({ isActive: false });
    const fraudUsers = await User.countDocuments({ isFraudulent: true });
    const spamJobs = await Job.countDocuments({ isSpam: true });

    const applicationsReportData = await Application.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    
    // Format the report payload
    const applicationsReport = {
      Applied: 0,
      Shortlisted: 0,
      Rejected: 0,
      'Interview Scheduled': 0,
      Selected: 0,
      Hired: 0
    };
    
    applicationsReportData.forEach(item => {
      if (item._id && applicationsReport[item._id] !== undefined) {
          applicationsReport[item._id] = item.count;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalJobs,
        totalApplications,
        totalHires,
        activeJobs,
        expiredJobs,
        blockedUsers,
        fraudUsers,
        spamJobs,
        securityAlerts: fraudUsers + spamJobs,
        applicationsReport
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
