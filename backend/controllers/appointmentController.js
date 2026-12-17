const Appointment = require('../models/Appointment');

const createAppointment = async (req, res) => {
  try {
    const { doctorName, date, time, reason } = req.body;
    if (!doctorName || !date || !time) {
      return res.status(400).json({ message: 'Doctor name, date, and time are required' });
    }
    const appt = await Appointment.create({
      patientUser: req.user._id,
      doctorName,
      date,
      time,
      reason,
    });
    res.status(201).json(appt);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyAppointments = async (req, res) => {
  try {
    const appts = await Appointment.find({ patientUser: req.user._id }).sort({ date: 1 });
    res.json(appts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createAppointment, getMyAppointments };
