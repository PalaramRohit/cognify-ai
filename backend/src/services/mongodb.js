/**
 * MongoDB Connection Service
 */

const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('CRITICAL: MONGODB_URI missing in .env');
}

const connectDB = async () => {
  if (!MONGODB_URI) {
    console.log('--------------------------------------------------');
    console.log('⚠️  WARNING: MONGODB_URI is undefined.');
    console.log('Please add MONGODB_URI to your backend/.env file.');
    console.log('Backend will continue to run, but DB features will fail.');
    console.log('--------------------------------------------------');
    return;
  }
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('--------------------------------------------------');
    console.log('🍃 MongoDB Connected Successfully');
    console.log('--------------------------------------------------');
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err.message);
  }
};

module.exports = connectDB;
