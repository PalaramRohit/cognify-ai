/**
 * Rule-based difficulty predictor
 * // TODO: replace rule-based ML with trained model
 */

/**
 * Calculates the next difficulty level based on accuracy history.
 * @param {number[]} accuracyHistory - Array of accuracy values (0 to 1)
 * @returns {'easy' | 'normal' | 'hard'}
 */
const calculateDifficulty = (accuracyHistory) => {
  if (!accuracyHistory || accuracyHistory.length === 0) return 'normal';

  // Take the last 5 attempts
  const recentHistory = accuracyHistory.slice(-5);
  const avgAccuracy = recentHistory.reduce((a, b) => a + b, 0) / recentHistory.length;

  if (avgAccuracy < 0.5) {
    return 'easy';
  } else if (avgAccuracy >= 0.5 && avgAccuracy <= 0.75) {
    return 'normal';
  } else {
    return 'hard';
  }
};

module.exports = {
  calculateDifficulty
};
