/**
 * Learning State Agent
 * Pure rule-based logic. NO LLM call.
 */

const { STATES } = require('../lib/constants');

/**
 * Determines the student's learning state based on performance metrics.
 * @param {object} input - { accuracy, avgResponseTime, consecutiveWrong, questionsAttempted, focusScore }
 * @returns {object} - { state, confidence, reasoning }
 */
const learningStateAgent = (input) => {
  const { accuracy, avgResponseTime, consecutiveWrong, questionsAttempted, focusScore } = input;

  // Not enough data edge case
  if (questionsAttempted < 3) {
    return {
      state: STATES.NORMAL,
      confidence: 0.5,
      reasoning: "Initial assessment phase; waiting for more data points."
    };
  }

  // Struggling logic
  if (accuracy < 0.45 || consecutiveWrong >= 3) {
    return {
      state: STATES.STRUGGLING,
      confidence: 0.8,
      reasoning: accuracy < 0.45 
        ? `Accuracy is below threshold (${Math.round(accuracy * 100)}%).` 
        : `Student has missed ${consecutiveWrong} questions in a row.`
    };
  }

  // Advanced logic
  if (accuracy >= 0.75 && avgResponseTime < 8000) {
    return {
      state: STATES.ADVANCED,
      confidence: 0.9,
      reasoning: `High accuracy (${Math.round(accuracy * 100)}%) combined with fast response times.`
    };
  }

  // Default Normal logic
  return {
    state: STATES.NORMAL,
    confidence: 0.7,
    reasoning: "Student is performing within expected parameters."
  };
};

module.exports = learningStateAgent;
