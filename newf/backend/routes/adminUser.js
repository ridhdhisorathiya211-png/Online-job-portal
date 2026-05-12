const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');

router.use(protect, authorize('admin'));

router.get('/', async (req, res) => {
  try {
    const query = {};

    if (req.query.role) {
      query.role = req.query.role;
    }

    const users = await User.find(query).select('-password').sort('-createdAt');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive must be a boolean value' });
    }

    if (req.user.id === req.params.id && !isActive) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isActive = isActive;
    await user.save();

    res.json({ message: 'User status updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.patch('/:id/fraud', async (req, res) => {
  try {
    const { isFraudulent, securityNote = '' } = req.body;

    if (typeof isFraudulent !== 'boolean') {
      return res.status(400).json({ message: 'isFraudulent must be a boolean value' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isFraudulent = isFraudulent;
    user.securityNote = securityNote;

    if (isFraudulent) {
      user.isActive = false;
    }

    await user.save();

    res.json({ message: 'User fraud status updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.patch('/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    const allowedRoles = ['jobseeker', 'employer', 'admin'];

    if (!role || !allowedRoles.includes(role)) {
      return res.status(400).json({
        message: `Role is required and must be one of: ${allowedRoles.join(', ')}`
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = role;
    await user.save();

    res.json({ message: 'User role updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

module.exports = router;
