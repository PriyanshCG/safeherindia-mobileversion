const dns = require('dns');
const mongoose = require('mongoose');

// Use public DNS servers so Windows/ISP routers don't block MongoDB SRV lookups
dns.setServers(['8.8.8.8', '1.1.1.1']);

// Connects to MongoDB Atlas using the MONGO_URI from .env
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing in backend/.env');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
