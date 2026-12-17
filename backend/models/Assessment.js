const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema(
  {
    patientUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    inputs: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    prediction: {
      type: Number,
      enum: [0, 1],
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
    probability: {
      type: Number,
      required: true,
    },
    threshold: {
      type: Number,
      required: true,
    },
    modelName: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assessment', assessmentSchema);
