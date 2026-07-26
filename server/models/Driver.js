const mongoose = require('mongoose');

const DriverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  licenseNumber: { type: String, required: true, unique: true },
  licenseExpiryDate: { type: Date, required: true },
  dutyHoursToday: { type: Number, default: 0, min: 0, max: 24 },
  status: { type: String, enum: ['Available', 'On Duty', 'Off Duty', 'Suspended'], default: 'Available' },
  contactNumber: { type: String, default: '' },
  vehicleCategory: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Driver', DriverSchema);
