const { adaptationClient } = require('../services/llmClients');
const { ADAPTATION_SYSTEM_PROMPT } = require('../lib/prompts');
const { MODES, DIFFICULTIES } = require('../lib/constants');

/**
 * Decides what mode and difficulty to use next based on current performance.
 * @param {object} input - { state, currentMode, currentDifficulty, topic, accuracy, weakSubtopics }
 * @returns {Promise<object>} - { recommendedMode, recommendedDifficulty, reason, shouldChange }
 */
const adaptationAgent = async (input) => {
  const userPrompt = JSON.stringify(input);

  try {
    const response = await adaptationClient(ADAPTATION_SYSTEM_PROMPT, userPrompt);
    
    // Parse response text as JSON
    let result;
    try {
      // Handle potential markdown formatting from LLM
      const cleanedText = response.text.replace(/```json|```/g, '').trim();
      result = JSON.parse(cleanedText);
    } catch (parseError) {
      console.warn('Failed to parse Adaptation Agent JSON, using defaults:', response.text);
      result = {
        recommendedMode: input.currentMode || MODES.CONCEPT,
        recommendedDifficulty: input.currentDifficulty || DIFFICULTIES.NORMAL,
        reason: "Adaptive logic fallback triggered due to parsing error.",
        shouldChange: false
      };
    }

    return {
      ...result,
      latency_ms: response.latency_ms,
      model: response.model
    };
  } catch (error) {
    console.error('Adaptation Agent error:', error);
    return {
      recommendedMode: input.currentMode || MODES.CONCEPT,
      recommendedDifficulty: input.currentDifficulty || DIFFICULTIES.NORMAL,
      reason: "Adaptive logic fallback triggered due to service error.",
      shouldChange: false,
      error: true
    };
  }
};

module.exports = adaptationAgent;
