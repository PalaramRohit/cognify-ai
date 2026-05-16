/**
 * Session Routes (MongoDB)
 */

const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const Question = require('../models/Question');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { runOrchestrator } = require('../orchestrator/orchestrator');

router.use(authMiddleware);

/**
 * POST /api/session/start
 */
router.post('/start', async (req, res, next) => {
  try {
    const { topic, subject } = req.body;

    const session = new Session({
      userId: req.user.id,
      topic,
      subject
    });

    await session.save();

    res.status(201).json({
      success: true,
      data: session
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/session/:sessionId/answer
 */
router.post('/:sessionId/answer', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const answerData = req.body; // { isCorrect, responseTime, ... }

    const session = await Session.findById(sessionId).populate('userId');
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

    // Update metrics
    const newAttempted = session.stats.questionsAttempted + 1;
    const newCorrect = answerData.isCorrect ? session.stats.questionsCorrect + 1 : session.stats.questionsCorrect;
    
    session.stats.questionsAttempted = newAttempted;
    session.stats.questionsCorrect = newCorrect;
    session.stats.accuracy = newCorrect / newAttempted;
    session.stats.avgResponseTime = Math.round(((session.stats.avgResponseTime || 0) * (newAttempted - 1) + answerData.responseTime) / newAttempted);

    // Run Orchestrator
    const orchestratorResult = await runOrchestrator(
      { 
        ...session.toObject(), 
        id: session._id, 
        user_name: session.userId.name,
        focus_score: session.stats.focusScore 
      },
      { ...answerData, currentAccuracy: session.stats.accuracy }
    );

    // Update session from orchestrator
    session.state = orchestratorResult.state;
    session.mode = orchestratorResult.adaptedMode;
    session.difficulty = orchestratorResult.adaptedDifficulty;
    session.stats.focusScore = orchestratorResult.state === 'focused' ? 90 : 60; // Mock mapping for now

    await session.save();

    // Log question
    const questionLog = new Question({
      sessionId: session._id,
      userId: req.user.id,
      topic: session.topic,
      difficulty: session.difficulty,
      mode: session.mode,
      questionText: answerData.questionText || "Dynamic Question",
      userAnswer: answerData.userAnswer,
      isCorrect: answerData.isCorrect,
      responseTime: answerData.responseTime,
      explanationGiven: orchestratorResult.conceptExplanation,
      adaptationReason: orchestratorResult.whyChanged
    });
    await questionLog.save();

    res.status(200).json({
      success: true,
      data: orchestratorResult
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/session/:sessionId
 */
router.get('/:sessionId', async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.sessionId);
    const questions = await Question.find({ sessionId: req.params.sessionId });

    res.status(200).json({
      success: true,
      data: { ...session.toObject(), questions }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
