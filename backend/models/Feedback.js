const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  answer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Answer',
    required: true
  },
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InterviewSession',
    required: true
  },
  score: {
    type: Number,
    min: 1,
    max: 10
  },
  strengths: {
    type: String
  },
  areasForImprovement: {
    type: String
  },
  idealAnswer: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Feedback', feedbackSchema);
