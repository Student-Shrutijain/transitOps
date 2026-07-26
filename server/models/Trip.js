const mongoose = require('mongoose');

const TripSchema = new mongoose.Schema({
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
  startLocation: { type: String, required: true },
  destination: { type: String, required: true },
  distance: { type: Number, required: true }, // in km
  durationHours: { type: Number, required: true }, // estimated duration in hours
  cargoType: { type: String, default: 'General Cargo' },
  cargoWeight: { type: Number, default: 0 }, // in kg
  status: { type: String, enum: ['Draft', 'Dispatched', 'Completed', 'Cancelled'], default: 'Draft' },
  startTime: { type: Date },
  endTime: { type: Date },
  actualDistance: { type: Number }, // Actual km driven — filled when completing a trip
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Trip', TripSchema);
