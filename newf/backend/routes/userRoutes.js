const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const User = require('../models/User');
const { protect } = require('../middleware/auth'); // Fixed import

// Upload Resume Route
router.post('/upload-resume', protect, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    // Update user profile with resume path
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const relativePath = `uploads/${req.file.filename}`;
    user.profile.resume = relativePath;
    // Also save at top-level if asked implicitly
    user.resume = relativePath;
    await user.save();

    res.status(200).json({
      success: true,
      data: {
        resumeUrl: relativePath
      },
      message: 'Resume uploaded successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/upload-portfolio', protect, upload.single('portfolio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const relativePath = `uploads/${req.file.filename}`;
    user.profile.portfolio = relativePath;
    await user.save();

    res.status(200).json({
      success: true,
      data: {
        portfolioUrl: relativePath
      },
      message: 'Portfolio uploaded successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get User Profile Route
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update User Profile Route
router.put('/profile', protect, async (req, res) => {
  try {
    const updates = req.body || {};
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const topLevelFields = ['name', 'email'];
    topLevelFields.forEach((field) => {
      if (updates[field] !== undefined) {
        user[field] = updates[field];
      }
    });

    if (updates.profile && typeof updates.profile === 'object') {
      const normalizedProfile = { ...updates.profile };

      if (typeof normalizedProfile.skills === 'string') {
        normalizedProfile.skills = normalizedProfile.skills
          .split(',')
          .map((skill) => skill.trim())
          .filter(Boolean);
      }

      user.profile = {
        ...user.profile,
        ...normalizedProfile
      };
    }

    await user.save();

    const safeUser = await User.findById(req.user.id).select('-password');
    res.status(200).json({ success: true, user: safeUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
});

// Get User Saved Jobs Route
router.get('/saved-jobs', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('savedJobs');
    res.status(200).json({ success: true, data: user.savedJobs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
