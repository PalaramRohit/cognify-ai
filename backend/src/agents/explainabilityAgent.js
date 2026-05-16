const { explainabilityClient } = require('../services/llmClients');
const { EXPLAINABILITY_SYSTEM_PROMPT } = require('../lib/prompts');

/**
 * Generates an explanation for adaptation and the concept itself.
 * @param {object} input - { topic, mode, adaptationReason, userState, conceptToExplain, previousExplanation }
 * @returns {Promise<object>} - { whyChanged, conceptExplanation, fullText }
 */
const explainabilityAgent = async (input) => {
  const userPrompt = JSON.stringify(input);

  try {
    const response = await explainabilityClient(EXPLAINABILITY_SYSTEM_PROMPT, userPrompt);
    
    // Claude usually returns well-structured text, but we'll try to split if it follows our prompt
    // Our prompt asks for 1. whyChanged and 2. conceptExplanation
    const text = response.text;
    
    return {
      fullText: text,
      latency_ms: response.latency_ms,
      model: response.model
    };
  } catch (error) {
    console.error('Explainability Agent error:', error);
    return {
      fullText: "Keep going! You're doing great. Let's try this next part.",
      latency_ms: 0,
      model: 'fallback'
    };
  }
};

module.exports = explainabilityAgent;
