/**
 * Question Routes
 */

const express = require('express');
const router = express.Router();
const { adaptationClient } = require('../services/llmClients');
const { QUESTION_GENERATION_PROMPT } = require('../lib/prompts');
const { questionGenerateSchema } = require('../lib/validators');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

/**
 * POST /api/question/generate
 * Generates a question based on topic, mode, and difficulty.
 */
router.post('/generate', async (req, res, next) => {
  try {
    const validatedData = questionGenerateSchema.parse(req.body);
    
    const userPrompt = JSON.stringify({
      topic: validatedData.topic,
      mode: validatedData.mode,
      difficulty: validatedData.difficulty,
      previousQuestions: validatedData.previousQuestions || []
    });

    const response = await adaptationClient(QUESTION_GENERATION_PROMPT, userPrompt);

    let questionData;
    try {
      let cleanedText = response.text;
      const startIdx = cleanedText.indexOf('{');
      const endIdx = cleanedText.lastIndexOf('}');
      if (startIdx !== -1 && endIdx !== -1) {
        cleanedText = cleanedText.substring(startIdx, endIdx + 1);
      }
      questionData = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error('Failed to parse question generation JSON:', response.text);
      throw new Error('Failed to generate a valid question format');
    }

    res.status(200).json({
      success: true,
      data: {
        ...questionData,
        latency_ms: response.latency_ms,
        model: response.model
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
