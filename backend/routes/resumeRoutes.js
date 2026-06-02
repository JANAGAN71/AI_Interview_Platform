const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadAndGenerate } = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// @route   POST /api/resume/generate
router.post('/generate', protect, upload.single('resume'), uploadAndGenerate);

module.exports = router;
