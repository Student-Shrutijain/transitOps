const mongoose = require('mongoose');

const MaintenanceSchema = new mongoose.Schema({
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  serviceType: { 
    type: String, 
    enum: ['Routine Checkup', 'Oil Change', 'Engine Repair', 'Tire Replacement', 'Brake Service', 'Other'], 
    required: true 
  },
  cost: { type: Number, required: true },
  odometerAtService: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  notes: { type: String },
  status: { type: String, enum: ['Pending', 'Completed'], default: 'Completed' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Maintenance', MaintenanceSchema);
