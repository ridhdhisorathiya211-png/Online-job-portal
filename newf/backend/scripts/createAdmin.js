require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function createAdmin() {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri);
    
    const adminData = {
      name: 'Admin User',
      email: 'admin@jobportal.com',
      password: 'admin123',
      role: 'admin'
    };
    
    const existing = await User.findOne({ email: adminData.email });
    if (existing) {
      existing.role = 'admin';
      await existing.save();
      console.log('Existing user promoted to admin:', existing.email);
      process.exit();
    }

    const admin = await User.create(adminData);
    console.log('Admin created:', admin.email);
    
    process.exit();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createAdmin();
