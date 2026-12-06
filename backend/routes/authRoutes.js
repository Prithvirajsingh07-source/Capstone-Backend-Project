const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  toggleSavedJob
} = require('../controllers/authController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const uploadResume = require('../middleware/uploadMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, uploadResume.single('resume'), updateProfile);
router.post('/save-job/:jobId', protect, authorizeRoles('seeker'), toggleSavedJob);

module.exports = router;
