const mongoose = require('mongoose');

const interviewSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobRole: {
    type: String,
    required: true,
    trim: true
  },
  interviewType: {
    type: String,
    enum: ['Technical coding', 'system design', 'behavioral (STAR)', 'HR / culture-fit', 'case study'],
    required: true
  },
  company: {
    type: String,
    enum: ['FAANG', 'startup', 'consulting']
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  questionCount: {
    type: Number,
    default: 8
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed'],
    default: 'in-progress'
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  overallScore: {
    type: Number
  },
  strengths: [String],
  weaknesses: [String],
  suggestedStudyTopics: [String]
}, {
  timestamps: true
});

module.exports = mongoose.model('InterviewSession', interviewSessionSchema);
