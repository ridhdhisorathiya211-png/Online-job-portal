const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');

router.use(protect, authorize('admin'));

router.get('/', async (req, res) => {
  try {
    const employers = await User.find({ role: 'employer' }).select('-password').sort('-createdAt');

    const payload = employers.map((emp) => ({
      ...emp.toObject(),
      company: emp.profile?.companyName || 'N/A'
    }));

    res.json(payload);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const employer = await User.findById(req.params.id);
    if (!employer) {
      return res.status(404).json({ message: 'Employer not found' });
    }
    if (employer.role !== 'employer') {
      return res.status(400).json({ message: 'User is not an employer' });
    }

    await employer.deleteOne();
    res.json({ message: 'Employer deleted successfully' });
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

    const employer = await User.findById(req.params.id);
    if (!employer) {
      return res.status(404).json({ message: 'Employer not found' });
    }

    if (employer.role !== 'employer') {
      return res.status(400).json({ message: 'User is not an employer' });
    }

    employer.isActive = isActive;
    await employer.save();

    res.json({ message: 'Employer status updated successfully', employer });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const employer = await User.findById(req.params.id);
    if (!employer) {
      return res.status(404).json({ message: 'Employer not found' });
    }

    const { name, email, role } = req.body;

    if (name) employer.name = name;
    if (email) employer.email = email;
    if (role && ['jobseeker', 'employer', 'admin'].includes(role)) {
      employer.role = role;
    }

    await employer.save();
    res.json({ message: 'Employer updated successfully', employer });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

router.patch('/:id/verify', async (req, res) => {
  try {
    const employer = await User.findById(req.params.id);
    if (!employer) {
      return res.status(404).json({ message: 'Employer not found' });
    }

    employer.verified = Boolean(req.body.verified);
    await employer.save();

    res.json({ message: 'Employer verification updated successfully', employer });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

module.exports = router;
