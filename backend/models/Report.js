const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    patientUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    originalName: { type: String, required: true },
    storedFilename: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    reportDate: { type: String, default: null },
    extractedParameters: { type: mongoose.Schema.Types.Mixed, default: {} },
    warnings: { type: [String], default: [] },
    consentGiven: { type: Boolean, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
