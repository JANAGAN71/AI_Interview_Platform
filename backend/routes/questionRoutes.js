const express = require('express');
const router = express.Router();
const { generateQuestions } = require('../controllers/questionController');
const { protect } = require('../middleware/authMiddleware');

router.post('/generate', protect, generateQuestions);

module.exports = router;
