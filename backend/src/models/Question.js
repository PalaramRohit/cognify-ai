const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String },
  difficulty: { type: String },
  mode: { type: String },
  questionText: { type: String },
  userAnswer: { type: String },
  isCorrect: { type: Boolean },
  responseTime: { type: Number },
  explanationGiven: { type: String },
  adaptationReason: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Question', questionSchema);
