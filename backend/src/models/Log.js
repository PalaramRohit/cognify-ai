const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  agent: { type: String },
  action: { type: String },
  prevState: { type: String },
  newState: { type: String },
  prevMode: { type: String },
  newMode: { type: String },
  llmUsed: { type: String },
  latencyMs: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Log', logSchema);
