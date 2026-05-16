const { motivationClient } = require('../services/llmClients');
const { MOTIVATION_SYSTEM_PROMPT } = require('../lib/prompts');

/**
 * Generates a short motivational message.
 * @param {object} input - { state, streak, accuracy, name }
 * @returns {Promise<object>} - { message }
 */
const motivationAgent = async (input) => {
  const userPrompt = JSON.stringify(input);

  try {
    const response = await motivationClient(MOTIVATION_SYSTEM_PROMPT, userPrompt);
    
    return {
      message: response.text.trim(),
      latency_ms: response.latency_ms,
      model: response.model
    };
  } catch (error) {
    console.error('Motivation Agent error:', error);
    return {
      message: "Stay focused, you've got this!",
      latency_ms: 0,
      model: 'fallback'
    };
  }
};

module.exports = motivationAgent;
