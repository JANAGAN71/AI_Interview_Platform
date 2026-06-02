const InterviewSession = require('../models/InterviewSession');

const getSessions = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const sessions = await InterviewSession.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit);

    // Map to what frontend expects
    const formattedSessions = sessions.map(session => ({
      _id: session._id,
      role: session.jobRole,
      type: session.interviewType,
      difficulty: session.difficulty || 'Medium',
      date: session.createdAt,
      score: session.overallScore || 0,
      duration: session.duration || '20m'
    }));

    return res.status(200).json(formattedSessions);
  } catch (error) {
    console.error("Error fetching sessions:", error);
    return res.status(500).json({ success: false, error: 'Server Error' });
  }
};

const getSessionById = async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }
    return res.status(200).json(session);
  } catch (error) {
    console.error("Error fetching session:", error);
    return res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = {
  getSessions,
  getSessionById
};
