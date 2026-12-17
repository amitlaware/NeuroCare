const express = require('express');
const router = express.Router();
const { runPrediction, getMyAssessments, getPatientAssessments } = require('../controllers/assessmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/predict', protect, runPrediction);
router.get('/my', protect, getMyAssessments);
router.get('/patient/:userId', protect, authorize('doctor', 'caregiver'), getPatientAssessments);

module.exports = router;
