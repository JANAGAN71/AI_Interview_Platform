const aiService = require('../services/aiService');
const InterviewSession = require('../models/InterviewSession');

const testCompletion = async (req, res) => {
  try {
    const { prompt } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const response = await aiService.generateCompletion(prompt);
    
    return res.status(200).json({
      success: true,
      data: response.content,
    });
  } catch (error) {
    console.error("Controller Error:", error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate completion from AI service.',
      details: error.message
    });
  }
};

const evaluateAnswer = async (req, res) => {
  try {
    let { role, experience, difficulty, question, idealAnswer, keyPoints, candidateAnswer } = req.body;

    if (!role || !experience || !difficulty || !question || !candidateAnswer) {
      return res.status(400).json({ message: 'Missing required fields for evaluation' });
    }

    // If idealAnswer is not provided, generate it along with keyPoints
    if (!idealAnswer) {
      const generatedIdealData = await aiService.generateIdealAnswer(role, experience, difficulty, question);
      idealAnswer = generatedIdealData.idealAnswer;
      if (!keyPoints && generatedIdealData.keyPoints) {
        keyPoints = generatedIdealData.keyPoints.join(', ');
      }
    }

    const evaluation = await aiService.evaluateCandidateAnswer(
      role,
      experience,
      difficulty,
      question,
      idealAnswer,
      keyPoints || '',
      candidateAnswer
    );

    return res.status(200).json({
      success: true,
      data: evaluation,
      idealAnswer: idealAnswer,
      keyPoints: keyPoints,
    });
  } catch (error) {
    console.error("Controller Error evaluating answer:", error);
    return res.status(500).json({
      success: false,
      error: 'Failed to evaluate answer.',
      details: error.message
    });
  }
};

const generateReport = async (req, res) => {
  try {
    const { role, experience, interviewType, company, interviewData } = req.body;

    if (!role || !experience || !interviewType || !interviewData || !Array.isArray(interviewData)) {
      return res.status(400).json({ message: 'Missing required fields: role, experience, interviewType, or valid interviewData array' });
    }

    const report = await aiService.generateSessionReport(role, experience, interviewData);

    const session = new InterviewSession({
      user: req.user._id,
      jobRole: role,
      interviewType: interviewType,
      company: company,
      status: 'completed',
      endTime: Date.now(),
      overallScore: report.overallScore,
      strengths: report.strengths || [],
      weaknesses: report.weaknesses || [],
      suggestedStudyTopics: report.suggestedStudyTopics || []
    });

    await session.save();

    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error("Controller Error generating session report:", error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate session report.',
      details: error.message
    });
  }
};

const getProgressTracking = async (req, res) => {
  try {
    const sessions = await InterviewSession.find({ user: req.user._id, status: 'completed' })
      .sort({ createdAt: 1 })
      .select('createdAt jobRole overallScore');

    return res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions
    });
  } catch (error) {
    console.error("Controller Error fetching progress tracking:", error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch progress data.',
      details: error.message
    });
  }
};

const createSession = async (req, res) => {
  try {
    const { type, role, experienceLevel, difficulty, questionCount } = req.body;
    
    // Map the frontend types to the schema enums
    let mappedType = type;
    if (type === 'technical') mappedType = 'Technical coding';
    if (type === 'system_design') mappedType = 'system design';
    if (type === 'behavioral') mappedType = 'behavioral (STAR)';
    if (type === 'hr_culture') mappedType = 'HR / culture-fit';

    const session = await InterviewSession.create({
      user: req.user._id,
      jobRole: role || 'Unknown Role',
      interviewType: mappedType || 'Technical coding',
      difficulty: difficulty || 'Medium',
      questionCount: questionCount || 8,
      status: 'in-progress'
    });

    return res.status(201).json({
      success: true,
      sessionId: session._id,
      session
    });
  } catch (error) {
    console.error("Controller Error creating session:", error);
    return res.status(500).json({
      success: false,
      error: 'Failed to create session.',
      details: error.message
    });
  }
};

module.exports = {
  testCompletion,
  evaluateAnswer,
  generateReport,
  getProgressTracking,
  createSession,
};
