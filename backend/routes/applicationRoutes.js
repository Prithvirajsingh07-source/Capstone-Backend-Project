const express = require('express');
const router = express.Router();
const {
  applyForJob,
  getMyApplications,
  getJobApplications,
  getRecruiterDashboardStats,
  updateApplicationStatus,
  withdrawApplication
} = require('../controllers/applicationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const uploadResume = require('../middleware/uploadMiddleware');

router.post('/apply/:jobId', protect, authorizeRoles('seeker'), uploadResume.single('resume'), applyForJob);
router.get('/my-applications', protect, authorizeRoles('seeker'), getMyApplications);
router.delete('/:id', protect, authorizeRoles('seeker'), withdrawApplication);

router.get('/recruiter/dashboard', protect, authorizeRoles('recruiter'), getRecruiterDashboardStats);
router.get('/job/:jobId', protect, authorizeRoles('recruiter'), getJobApplications);
router.put('/:id/status', protect, authorizeRoles('recruiter'), updateApplicationStatus);

module.exports = router;
