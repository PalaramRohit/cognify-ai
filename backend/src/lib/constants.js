/**
 * Cognify AI Constants
 */

const MODES = {
  CONCEPT: 'concept',
  VISUAL: 'visual',
  ANALOGY: 'analogy',
  QUIZ: 'quiz'
};

const DIFFICULTIES = {
  EASY: 'easy',
  NORMAL: 'normal',
  HARD: 'hard'
};

const STATES = {
  STRUGGLING: 'struggling',
  NORMAL: 'normal',
  ADVANCED: 'advanced'
};

const MODEL_ROUTING = {
  ADAPTATION: 'gemini',
  EXPLANATION: 'claude',
  MOTIVATION: 'groq',
  QUIZ_GENERATE: 'gemini',
  PS05_ANALYSIS: 'claude'
};

const SCENARIOS = {
  JOB: 'job',
  LOAN: 'loan',
  COLLEGE: 'college',
  SCHOLARSHIP: 'scholarship'
};

module.exports = {
  MODES,
  DIFFICULTIES,
  STATES,
  MODEL_ROUTING,
  SCENARIOS
};
