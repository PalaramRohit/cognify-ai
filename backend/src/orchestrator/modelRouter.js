const { MODEL_MAP } = require('../services/llmClients');

/**
 * Routes a task type to the appropriate model provider.
 * @param {string} taskType - Type of task (adaptation, explainability, motivation, analysis)
 * @returns {string} - Model ID from MODEL_MAP
 */
const routeModel = (taskType) => {
  const model = MODEL_MAP[taskType] || MODEL_MAP.adaptation;
  
  console.log(`Routing decision: Task '${taskType}' -> Model '${model}'`);
  
  return model;
};

module.exports = {
  routeModel
};
