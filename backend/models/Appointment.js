const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patientUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorName: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    reason: { type: String, trim: true, default: 'Cognitive Screening Follow-up' },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
