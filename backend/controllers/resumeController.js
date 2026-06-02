const pdfParse = require('pdf-parse');
const aiService = require('../services/aiService');

// @desc    Upload resume, parse it, and generate questions
// @route   POST /api/resume/generate
// @access  Private
const uploadAndGenerate = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No resume file uploaded' });
    }

    // 1. Extract text from PDF
    const pdfData = await pdfParse(req.file.buffer);
    const resumeText = pdfData.text;

    if (!resumeText || resumeText.trim() === '') {
      return res.status(400).json({ message: 'Could not extract text from the provided PDF.' });
    }

    // 2. Parse resume data using AI
    const parsedData = await aiService.parseResumeData(resumeText);
    
    // Validate parsed data
    if (!parsedData.role || !parsedData.experienceLevel || !parsedData.skills) {
      return res.status(500).json({ message: 'Failed to extract necessary details from resume.' });
    }

    // 3. Generate questions based on extracted data
    // Use default topic "Technical coding" if not provided by user, and use the extracted skills
    const topic = req.body.topic || 'Technical coding';
    const company = req.body.company || '';

    const questions = await aiService.generateInterviewQuestions(
      parsedData.role,
      parsedData.experienceLevel,
      topic,
      company,
      parsedData.skills
    );

    res.status(200).json({
      success: true,
      resumeDetails: {
        role: parsedData.role,
        experienceLevel: parsedData.experienceLevel,
        skills: parsedData.skills
      },
      count: questions.length,
      data: questions
    });
  } catch (error) {
    console.error('Resume parsing error:', error);
    res.status(500).json({ message: 'Failed to process resume and generate questions. ' + error.message });
  }
};

module.exports = {
  uploadAndGenerate,
};
