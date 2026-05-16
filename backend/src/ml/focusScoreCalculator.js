/**
 * Focus score calculator
 * // TODO: replace rule-based ML with trained model
 */

/**
 * Calculates a focus score (0-100) based on engagement metrics.
 * @param {object} metrics - { avgResponseTime, accuracy, consecutiveCorrect, timeOnTask }
 * @returns {number} - Normalized score 0-100
 */
const calculateFocusScore = ({ avgResponseTime, accuracy, consecutiveCorrect, totalQuestions }) => {
  // Speed score: response < 5s -> 100, 5-15s -> 70, >15s -> 40
  let speedScore = 40;
  if (avgResponseTime < 5000) {
    speedScore = 100;
  } else if (avgResponseTime < 15000) {
    speedScore = 70;
  }

  // Consistency score: consecutiveCorrect / total * 100
  const consistencyScore = totalQuestions > 0 ? (consecutiveCorrect / totalQuestions) * 100 : 0;

  // Formula: weighted sum normalized to 0-100
  // (accuracy * 40) + (speed_score * 30) + (consistency_score * 30)
  const accuracyWeighted = (accuracy || 0) * 40;
  const speedWeighted = (speedScore * 0.3); // 30%
  const consistencyWeighted = (consistencyScore * 0.3); // 30%

  const totalScore = accuracyWeighted + speedWeighted + consistencyWeighted;

  return Math.min(Math.max(Math.round(totalScore), 0), 100);
};

module.exports = {
  calculateFocusScore
};
