const express = require('express');
const router = express.Router();
const { 
  getSummary, 
  getScoresOverTime, 
  getSkillBreakdown, 
  getTypeBreakdown, 
  getWeakAreas 
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.get('/summary', protect, getSummary);
router.get('/scores-over-time', protect, getScoresOverTime);
router.get('/skill-breakdown', protect, getSkillBreakdown);
router.get('/type-breakdown', protect, getTypeBreakdown);
router.get('/weak-areas', protect, getWeakAreas);

module.exports = router;
