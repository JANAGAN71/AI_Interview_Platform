const aiService = require('../services/aiService');

// @desc    Generate interview questions
// @route   POST /api/questions/generate
// @access  Private
const generateQuestions = async (req, res) => {
  try {
    const { role, difficulty, topic, company } = req.body;

    if (!role || !difficulty || !topic) {
      return res.status(400).json({ message: 'Role, difficulty, and topic are required' });
    }

    const questions = await aiService.generateInterviewQuestions(role, difficulty, topic, company);

    res.status(200).json({
      success: true,
      count: questions.length,
      data: questions
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to generate questions. ' + error.message });
  }
};

module.exports = {
  generateQuestions,
};
