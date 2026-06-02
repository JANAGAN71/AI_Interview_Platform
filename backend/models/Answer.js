const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InterviewSession',
    required: true
  },
  question: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  textResponse: {
    type: String,
    required: true
  },
  timeTakenSeconds: {
    type: Number
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Answer', answerSchema);
