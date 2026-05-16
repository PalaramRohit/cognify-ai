/**
 * Cognify AI - Server Entry Point
 */

const app = require('./app');
const { logger } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const commandRoutes = require('./routes/command');
const interviewRoutes = require('./routes/interview');
const analyticsRoutes = require('./routes/analytics');
const sessionRoutes = require('./routes/session');

app.use('/api/auth', authRoutes);
app.use('/api/command', commandRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/session', sessionRoutes);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  const message = `🚀 Cognify AI backend is live!`;
  
  console.log('--------------------------------------------------');
  console.log(message);
  console.log(`🔗 Click to test: ${url}/health`);
  console.log('--------------------------------------------------');
  
  logger.info(`Server started on ${url}`);
});

// Handle unhandled rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
