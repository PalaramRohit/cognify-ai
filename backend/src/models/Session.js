const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String, required: true },
  intent: { type: String, required: true },
  summary: { type: String },
  subject: { type: String },
  state: { type: String, default: 'normal' },
  mode: { type: String, default: 'concept' },
  difficulty: { type: String, default: 'normal' },
  stats: {
    questionsAttempted: { type: Number, default: 0 },
    questionsCorrect: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    avgResponseTime: { type: Number, default: 0 },
    focusScore: { type: Number, default: 0 },
    retentionGain: { type: Number, default: 0 }
  },
  endedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);
