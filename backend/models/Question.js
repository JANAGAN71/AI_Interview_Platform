const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['Technical coding', 'system design', 'behavioral (STAR)', 'HR / culture-fit', 'case study'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  company: {
    type: String,
    enum: ['FAANG', 'startup', 'consulting']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Question', questionSchema);
