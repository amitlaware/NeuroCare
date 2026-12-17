const Patient = require('../models/Patient');

// @desc    Get current patient's profile (or create empty one if missing)
// @route   GET /api/patients/me
// @access  Private (patient)
const getMyProfile = async (req, res) => {
  try {
    let patient = await Patient.findOne({ user: req.user._id }).populate('user', 'name email role');
    if (!patient) {
      patient = await Patient.create({ user: req.user._id });
      patient = await patient.populate('user', 'name email role');
    }
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update current patient's profile & medical history
// @route   PUT /api/patients/me
// @access  Private (patient)
const updateMyProfile = async (req, res) => {
  try {
    const allowedFields = [
      'age',
      'gender',
      'ethnicity',
      'educationLevel',
      'phone',
      'emergencyContact',
      'medicalHistory',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const patient = await Patient.findOneAndUpdate(
      { user: req.user._id },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    ).populate('user', 'name email role');

    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all patients (for doctors/caregivers)
// @route   GET /api/patients
// @access  Private (doctor, caregiver)
const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find().populate('user', 'name email role');
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMyProfile, updateMyProfile, getAllPatients };
