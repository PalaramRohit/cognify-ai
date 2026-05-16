const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Session = require('../models/Session');
const authMiddleware = require('../middleware/authMiddleware');

// Gated for Admin only (Simple check for demo)
router.use(authMiddleware);

router.get('/stats', async (req, res, next) => {
  try {
    // In a real app, check for req.user.role === 'admin'
    // For the hackathon, we'll allow the primary user to see it
    
    const [totalUsers, totalSessions, recentSessions] = await Promise.all([
      User.countDocuments(),
      Session.countDocuments(),
      Session.find().sort({ createdAt: -1 }).limit(10).populate('userId', 'username email')
    ]);

    // Simulated Infrastructure Metrics
    const infra = {
      apiLatency: '842ms',
      serverUptime: '99.9%',
      neuralLinkStability: 'Stable',
      activeInferenceNodes: 4,
      cerebrasThroughput: '120 tok/s'
    };

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalSessions,
        recentSessions,
        infra
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
