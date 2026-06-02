const express = require('express');
const router = express.Router();
const { getSessions, getSessionById } = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getSessions);

router.route('/:id')
  .get(protect, getSessionById);

module.exports = router;
