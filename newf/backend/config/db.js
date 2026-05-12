const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MongoDB URI is missing. Set MONGODB_URI or MONGO_URI in .env');
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB Connected');
};

module.exports = connectDB;
