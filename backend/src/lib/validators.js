const { z } = require('zod');

const profileSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
  major: z.string().optional(),
  learning_goal: z.string().optional(),
});

const sessionStartSchema = z.object({
  topic: z.string(),
  subject: z.string().optional(),
});

const answerSchema = z.object({
  questionId: z.string().uuid().optional(),
  userAnswer: z.string(),
  isCorrect: z.boolean(),
  responseTime: z.number(),
  currentAccuracy: z.number(),
  questionsAttempted: z.number(),
  consecutiveWrong: z.number(),
  topic: z.string(),
});

const questionGenerateSchema = z.object({
  topic: z.string(),
  mode: z.enum(['concept', 'visual', 'analogy', 'quiz']),
  difficulty: z.enum(['easy', 'normal', 'hard']),
  previousQuestions: z.array(z.any()).optional(),
});

const ps05AnalyseSchema = z.object({
  scenario: z.enum(['job', 'loan', 'college', 'scholarship']),
  profileData: z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return { summary: val }; }
      }
      return val;
    },
    z.record(z.any())
  ),
});

module.exports = {
  profileSchema,
  sessionStartSchema,
  answerSchema,
  questionGenerateSchema,
  ps05AnalyseSchema
};
