const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:   { type: String, enum: ['video', 'code'], required: true },

  // Video interview fields
  transcript:   { type: String, default: '' },
  emotionLog:   [{ type: String }],
  speechResult: { type: Object, default: null },
  nlpResult:    { type: Object, default: null },

  // Code interview fields
  questionId:    { type: String, default: null },
  questionTitle: { type: String, default: '' },
  code:          { type: String, default: '' },
  languageId:    { type: Number, default: null },
  score:         { type: Number, default: 0 },
  timeTaken:     { type: Number, default: 0 },

  status:    { type: String, enum: ['active', 'completed'], default: 'active' },
  startedAt: { type: Date, default: Date.now },
  endedAt:   { type: Date, default: null },
});

module.exports = mongoose.model('Session', SessionSchema);
