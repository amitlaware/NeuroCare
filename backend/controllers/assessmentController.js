const Assessment = require('../models/Assessment');

// @desc    Run ML screening assessment via Python FastAPI service & save to history
// @route   POST /api/assessments/predict
// @access  Private
const runPrediction = async (req, res) => {
  try {
    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    const response = await fetch(`${aiUrl}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        message: 'AI service validation or prediction error',
        details: data,
      });
    }

    const saved = await Assessment.create({
      patientUser: req.user._id,
      inputs: req.body,
      prediction: data.prediction,
      label: data.label,
      probability: data.probability,
      threshold: data.threshold,
      modelName: data.model_name,
    });

    res.status(201).json({
      ...data,
      _id: saved._id,
      assessedAt: saved.createdAt,
    });
  } catch (error) {
    res.status(502).json({
      message: 'Could not reach AI/ML service. Make sure FastAPI is running on port 8000.',
      error: error.message,
    });
  }
};

// @desc    Get current user's assessment history
// @route   GET /api/assessments/my
// @access  Private
const getMyAssessments = async (req, res) => {
  try {
    const assessments = await Assessment.find({ patientUser: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(assessments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get assessments for a specific patient (doctor/caregiver)
// @route   GET /api/assessments/patient/:userId
// @access  Private (doctor, caregiver)
const getPatientAssessments = async (req, res) => {
  try {
    const assessments = await Assessment.find({ patientUser: req.params.userId }).sort({
      createdAt: -1,
    });
    res.json(assessments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { runPrediction, getMyAssessments, getPatientAssessments };
