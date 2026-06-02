const express = require('express');
const router = express.Router();
const interviewController = require('../controllers/interviewController');

const { protect } = require('../middleware/authMiddleware');

// Test route for AI completion
router.post('/test-ai', interviewController.testCompletion);

// Evaluate candidate answer
router.post('/evaluate', protect, interviewController.evaluateAnswer);

// Generate end-of-session report
router.post('/report', protect, interviewController.generateReport);

// Get progress tracking
router.get('/progress', protect, interviewController.getProgressTracking);

// Create session
router.post('/create', protect, interviewController.createSession);

module.exports = router;
