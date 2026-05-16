/**
 * Cognify AI - Express App Configuration
 */

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const { errorHandler } = require('./middleware/errorHandler');
const { authRateLimiter, llmRateLimiter } = require('./middleware/rateLimiter');
const connectDB = require('./services/mongodb');

// Connect to Database
connectDB();

// Import routes
const authRoutes = require('./routes/auth');
const sessionRoutes = require('./routes/session');
const questionRoutes = require('./routes/question');
const analyticsRoutes = require('./routes/analytics');
const ps05Routes = require('./routes/ps05');
const commandRoutes = require('./routes/command');
const adminRoutes = require('./routes/admin');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRateLimiter, authRoutes);
app.use('/api/session', llmRateLimiter, sessionRoutes);
app.use('/api/question', llmRateLimiter, questionRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ps05', llmRateLimiter, ps05Routes);
app.use('/api/command', llmRateLimiter, commandRoutes);
app.use('/api/admin', adminRoutes);

// Error Handling
app.use(errorHandler);

module.exports = app;
 
