const Job = require('../models/Job');

const toRegex = (value) => new RegExp(value, 'i');

const normalizeJobPayload = (body, user, { isUpdate = false } = {}) => {
  const payload = { ...body };

  if (!isUpdate) {
    payload.employer = user.id;
    payload.company = payload.company || user?.profile?.companyName || user?.name;
    payload.category = payload.category || 'Other';
    payload.status = payload.status || 'active';
  }

  if (typeof payload.location === 'string') {
    const city = payload.location.trim();
    payload.location = {
      city: city || 'Remote',
      state: '',
      country: '',
      remote: /remote/i.test(city)
    };
  }

  if (typeof payload.salary === 'string') {
    const nums = payload.salary.match(/\d+/g)?.map(Number) || [];
    if (nums.length >= 2) {
      payload.salary = {
        min: Math.min(nums[0], nums[1]),
        max: Math.max(nums[0], nums[1]),
        currency: 'USD',
        negotiable: false
      };
    } else if (nums.length === 1) {
      payload.salary = {
        min: nums[0],
        max: nums[0],
        currency: 'USD',
        negotiable: false
      };
    } else {
      payload.salary = {
        min: 0,
        max: 0,
        currency: 'USD',
        negotiable: true
      };
    }
  }

  if (typeof payload.skills === 'string') {
    payload.skills = payload.skills
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean);
  }

  return payload;
};

exports.getJobs = async (req, res) => {
  try {
    const {
      category,
      location,
      company,
      type,
      search,
      minSalary,
      maxSalary,
      experience,
      page = 1,
      limit = 10
    } = req.query;

    const query = { status: 'active' };
    const andClauses = [];

    if (category) query.category = category;
    if (type) query.type = type;

    if (location) {
      andClauses.push({
        $or: [
          { 'location.city': toRegex(location) },
          { 'location.state': toRegex(location) },
          { 'location.country': toRegex(location) }
        ]
      });
    }

    if (company) {
      andClauses.push({
        company: toRegex(company)
      });
    }

    if (search) {
      andClauses.push({
        $or: [
          { title: toRegex(search) },
          { company: toRegex(search) },
          { description: toRegex(search) }
        ]
      });
    }

    if (andClauses.length) {
      query.$and = andClauses;
    }

    if (minSalary) query['salary.min'] = { $gte: Number(minSalary) };
    if (maxSalary) query['salary.max'] = { $lte: Number(maxSalary) };
    if (experience) query['experience.min'] = { $lte: Number(experience) };

    const jobs = await Job.find(query)
      .populate('employer', 'name email profile.companyName')
      .sort('-createdAt')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const count = await Job.countDocuments(query);

    res.status(200).json({
      success: true,
      count,
      totalPages: Math.ceil(count / Number(limit)),
      currentPage: Number(page),
      jobs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('employer', 'name email profile');

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    job.views += 1;
    await job.save();

    res.status(200).json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createJob = async (req, res) => {
  try {
    const payload = normalizeJobPayload(req.body, req.user, { isUpdate: false });
    const job = await Job.create(payload);

    res.status(201).json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const existingJob = await Job.findById(req.params.id);

    if (!existingJob) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (existingJob.employer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this job' });
    }

    const payload = normalizeJobPayload(req.body, req.user, { isUpdate: true });

    const job = await Job.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.employer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this job' });
    }

    await job.deleteOne();

    res.status(200).json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getEmployerJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user.id })
      .populate({
        path: 'applicants',
        populate: {
          path: 'applicant',
          select: 'name email profile'
        }
      })
      .sort('-createdAt');

    res.status(200).json({ success: true, count: jobs.length, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleSaveJob = async (req, res) => {
  try {
    const user = req.user;
    const jobId = req.params.id;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const index = user.savedJobs.findIndex((id) => id.toString() === jobId);

    if (index > -1) {
      user.savedJobs.splice(index, 1);
      await user.save();
      return res.status(200).json({
        success: true,
        message: 'Job removed from saved jobs',
        saved: false
      });
    }

    user.savedJobs.push(jobId);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Job saved successfully',
      saved: true
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
