const fs = require('fs');
const path = require('path');
const Report = require('../models/Report');

// @desc    Upload a medical report, store privately, and extract parameters via FastAPI
// @route   POST /api/reports/upload
// @access  Private
const uploadReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    if (req.body.consentGiven !== 'true') {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Patient consent is required before processing medical reports.' });
    }

    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    const formData = new FormData();
    const fileBuffer = fs.readFileSync(req.file.path);
    const blob = new Blob([fileBuffer], { type: req.file.mimetype });
    formData.append('file', blob, req.file.originalname);

    let aiData = { extracted: {}, report_date: null, warnings: [] };
    try {
      const aiRes = await fetch(`${aiUrl}/extract-report`, {
        method: 'POST',
        body: formData,
      });
      if (aiRes.ok) {
        aiData = await aiRes.json();
      } else {
        aiData.warnings.push('AI extraction service returned an error.');
      }
    } catch {
      aiData.warnings.push('AI service unreachable; report saved without automatic extraction.');
    }

    const report = await Report.create({
      patientUser: req.user._id,
      originalName: req.file.originalname,
      storedFilename: req.file.filename,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      reportDate: aiData.report_date,
      extractedParameters: aiData.extracted || {},
      warnings: aiData.warnings || [],
      consentGiven: true,
    });

    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user's uploaded reports
// @route   GET /api/reports/my
// @access  Private
const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ patientUser: req.user._id }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reports for a specific patient (doctor/caregiver)
// @route   GET /api/reports/patient/:userId
// @access  Private (doctor, caregiver)
const getPatientReports = async (req, res) => {
  try {
    const reports = await Report.find({ patientUser: req.params.userId }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { uploadReport, getMyReports, getPatientReports };
