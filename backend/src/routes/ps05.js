/**
 * PS05 - Reject Me Simulator Routes
 */

const express = require('express');
const router = express.Router();
const { analysisClient } = require('../services/llmClients');
const { PS05_ANALYSIS_PROMPT } = require('../lib/prompts');
const { ps05AnalyseSchema } = require('../lib/validators');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

/**
 * POST /api/ps05/analyse
 * Analyses a profile for a specific scenario (job, loan, etc.)
 */
router.post('/analyse', async (req, res, next) => {
  try {
    const validatedData = ps05AnalyseSchema.parse(req.body);

    const userPrompt = JSON.stringify({
      scenario: validatedData.scenario,
      profileData: validatedData.profileData
    });

    const response = await analysisClient(PS05_ANALYSIS_PROMPT, userPrompt);

    let analysisResult;
    try {
      // Claude might wrap in markdown
      const cleanedText = response.text.replace(/```json|```/g, '').trim();
      analysisResult = JSON.parse(cleanedText);
    } catch (parseError) {
      console.warn('Failed to parse PS05 analysis JSON, returning raw text:', response.text);
      // Fallback: wrap raw text in a basic structure if parsing fails
      analysisResult = {
        summary: response.text,
        decision: 'borderline',
        overallScore: 50
      };
    }

    res.status(200).json({
      success: true,
      data: {
        ...analysisResult,
        latency_ms: response.latency_ms,
        model: response.model
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
