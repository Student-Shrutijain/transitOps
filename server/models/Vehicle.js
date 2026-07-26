const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema({
  plateNumber: { type: String, required: true, unique: true, uppercase: true },
  model: { type: String, required: true },
  fuelType: { type: String, enum: ['Diesel', 'Petrol', 'Electric', 'Hybrid'], default: 'Diesel' },
  tankCapacity: { type: Number, required: true }, // in Liters
  odometer: { type: Number, required: true, default: 0 }, // in km
  nextMaintenanceOdometer: { type: Number, required: true, default: 10000 }, // in km
  status: { type: String, enum: ['Active', 'In Maintenance', 'Out of Service', 'Available', 'On Trip', 'In Shop'], default: 'Available' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Vehicle', VehicleSchema);
