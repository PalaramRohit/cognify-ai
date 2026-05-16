/**
 * Rate Limiter Middleware
 */

const rateLimit = require('express-rate-limit');

// LLM routes: 30 req/min per user
const llmRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30,
  message: {
    success: false,
    error: 'Too many LLM requests, please try again in a minute.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false }
});

// Auth routes: 10 req/min per IP
const authRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10,
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again in a minute.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  llmRateLimiter,
  authRateLimiter
};
