const express = require('express');
const router = express.Router();
const { getMyProfile, updateMyProfile, getAllPatients } = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/me', protect, getMyProfile);
router.put('/me', protect, updateMyProfile);
router.get('/', protect, authorize('doctor', 'caregiver'), getAllPatients);

module.exports = router;
