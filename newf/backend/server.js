const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Core routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

// Admin routes
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/admin/users', require('./routes/adminUser'));
app.use('/api/admin/employers', require('./routes/adminEmployer'));
app.use('/api/admin/jobs', require('./routes/adminJob'));
app.use('/api/admin/reports', require('./routes/adminReport'));

// Compatibility routes for older frontend pages
app.use('/api/recruiter', require('./routes/recruiterCompat'));
app.use('/api/interviews', require('./routes/interview'));
app.use('/api/hiring-history', require('./routes/history'));
app.use('/api/saved-jobs', require('./routes/savedJobs'));
app.use('/api/upload', require('./routes/upload'));

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is running' });
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Server Error'
  });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB Connection Error:', err.message);
    process.exit(1);
  });
