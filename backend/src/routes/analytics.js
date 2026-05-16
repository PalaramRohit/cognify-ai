/**
 * Analytics Routes (MongoDB)
 */

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Session = require('../models/Session');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

/**
 * GET /api/analytics/dashboard
 */
router.get('/dashboard', async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [user, sessions] = await Promise.all([
      User.findById(userId),
      Session.find({ userId }).sort({ createdAt: -1 }).limit(20)
    ]);

    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    // Aggregate statistics
    const totalSessions = sessions.length;
    const avgFocus = sessions.length > 0 
      ? sessions.reduce((acc, s) => acc + (s.stats?.focusScore || 0), 0) / totalSessions 
      : 82;
    
    const retentionTrend = sessions.slice(0, 7).reverse().map(s => s.stats?.retentionGain || 5);
    
    // Derived "DNA" based on intents
    const intentCounts = sessions.reduce((acc, s) => {
      acc[s.intent] = (acc[s.intent] || 0) + 1;
      return acc;
    }, {});

    const analytics = {
      focusScore: Math.round(avgFocus),
      fatigue: Math.min(100, Math.max(5, (totalSessions * 5) % 40)), // Simple heuristic for fatigue
      understanding: user.understanding || 76,
      retentionRate: user.retentionRate || 68,
      learningStreak: user.learningStreak || 21,
      retentionTrend: retentionTrend.length > 0 ? retentionTrend : [5, 8, 4, 9, 6, 7, 8],
      
      dna: {
        visual: Math.min(95, 60 + (intentCounts['ROADMAP'] || 0) * 10),
        verbal: Math.min(95, 60 + (intentCounts['SOCRATIC'] || 0) * 10),
        logical: Math.min(95, 60 + (intentCounts['SYNTHESIS'] || 0) * 10),
        signature: (intentCounts['ROADMAP'] || 0) > (intentCounts['SOCRATIC'] || 0) ? 'Visual-Analytic' : 'Verbal-Synthesizer'
      },

      history: sessions.map(s => ({
        id: s._id,
        topic: s.topic,
        intent: s.intent,
        summary: s.summary,
        timeAgo: s.createdAt,
        accuracy: s.stats?.accuracy || 0
      })),

      profile: {
        level: user.level,
        xp: user.xp,
        name: user.name
      }
    };

    res.status(200).json({
      success: true,
      data: analytics
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
