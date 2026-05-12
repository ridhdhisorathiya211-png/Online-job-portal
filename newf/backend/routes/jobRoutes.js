const express = require('express');
const router = express.Router();
const {
  getJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
  getEmployerJobs,
  toggleSaveJob
} = require('../controllers/jobController');
const { applyForJob } = require('../controllers/applicationController');
const upload = require('../middleware/upload');

const { protect, authorize } = require('../middleware/auth');

// ================= PUBLIC ROUTES =================
router.get('/', getJobs);
router.get('/:id([0-9a-fA-F]{24})', getJob);

// ================= PROTECTED ROUTES =================
router.use(protect);

router.get('/employer/my-jobs', authorize('employer'), getEmployerJobs);

// ================= JOB SEEKER =================
// Canonical save endpoint
router.post('/:id/save', authorize('jobseeker'), toggleSaveJob);
// Compatibility save endpoints used by some legacy frontend components
router.post('/save/:id', authorize('jobseeker'), toggleSaveJob);
router.delete('/save/:id', authorize('jobseeker'), toggleSaveJob);
// Compatibility apply endpoint used by JobCard
router.post('/apply/:id', authorize('jobseeker'), upload.single('resume'), (req, res) => {
  req.params.jobId = req.params.id;
  return applyForJob(req, res);
});

// ================= EMPLOYER =================
router.post('/', authorize('employer', 'admin'), createJob);
router.put('/:id', authorize('employer', 'admin'), updateJob);
router.delete('/:id', authorize('employer', 'admin'), deleteJob);

module.exports = router;
