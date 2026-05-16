const express = require('express');
const router = express.Router();
const { generateInterviewResponse } = require('../services/geminiClient');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/chat', async (req, res) => {
  try {
    const { message, history, role, techStack, difficulty } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const aiResponse = await generateInterviewResponse(
      history || [], 
      message, 
      role || 'Software Engineer', 
      techStack || 'General', 
      difficulty || 'Medium'
    );

    res.status(200).json({
      success: true,
      data: {
        response: aiResponse
      }
    });

  } catch (error) {
    console.error('Interview Chat Error:', error);
    res.status(500).json({ success: false, error: 'Voice server error' });
  }
});

module.exports = router;
