/**
 * Learning pattern detector
 * // TODO: replace rule-based ML with trained model
 */

/**
 * Detects learning patterns from historical question data.
 * @param {object[]} questionsArray - Array of question logs
 * @returns {object} - { strongTopics[], weakTopics[], preferredMode }
 */
const detectPattern = (questionsArray) => {
  if (!questionsArray || questionsArray.length === 0) {
    return { strongTopics: [], weakTopics: [], preferredMode: 'concept' };
  }

  const topicMetrics = {};
  const modeMetrics = {};

  questionsArray.forEach(q => {
    // Topic metrics
    if (!topicMetrics[q.topic]) {
      topicMetrics[q.topic] = { correct: 0, total: 0 };
    }
    topicMetrics[q.topic].total += 1;
    if (q.is_correct) {
      topicMetrics[q.topic].correct += 1;
    }

    // Mode metrics
    if (!modeMetrics[q.mode]) {
      modeMetrics[q.mode] = { correct: 0, total: 0 };
    }
    modeMetrics[q.mode].total += 1;
    if (q.is_correct) {
      modeMetrics[q.mode].correct += 1;
    }
  });

  const strongTopics = Object.keys(topicMetrics).filter(topic => {
    const accuracy = topicMetrics[topic].correct / topicMetrics[topic].total;
    return accuracy > 0.75;
  });

  const weakTopics = Object.keys(topicMetrics).filter(topic => {
    const accuracy = topicMetrics[topic].correct / topicMetrics[topic].total;
    return accuracy < 0.6;
  });

  let preferredMode = 'concept';
  let highestAccuracy = -1;

  Object.keys(modeMetrics).forEach(mode => {
    const accuracy = modeMetrics[mode].correct / modeMetrics[mode].total;
    if (accuracy > highestAccuracy) {
      highestAccuracy = accuracy;
      preferredMode = mode;
    }
  });

  return {
    strongTopics,
    weakTopics,
    preferredMode
  };
};

module.exports = {
  detectPattern
};
