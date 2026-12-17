const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    age: { type: Number, min: 0, max: 120 },
    gender: { type: Number, enum: [0, 1] }, // 0: Male, 1: Female (matches dataset)
    ethnicity: { type: Number, enum: [0, 1, 2, 3] },
    educationLevel: { type: Number, enum: [0, 1, 2, 3] },
    phone: { type: String, trim: true },
    emergencyContact: { type: String, trim: true },
    assignedDoctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    medicalHistory: {
      familyHistoryAlzheimers: { type: Boolean, default: false },
      cardiovascularDisease: { type: Boolean, default: false },
      diabetes: { type: Boolean, default: false },
      depression: { type: Boolean, default: false },
      headInjury: { type: Boolean, default: false },
      hypertension: { type: Boolean, default: false },
      smoking: { type: Boolean, default: false },
      notes: { type: String, trim: true, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);
