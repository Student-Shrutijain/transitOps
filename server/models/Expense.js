const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
  category: { 
    type: String, 
    enum: ['Fuel', 'Toll', 'Meal', 'Maintenance', 'Parking', 'Misc'], 
    required: true 
  },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
  amount: { type: Number, required: true },
  description: { type: String },
  status: { 
    type: String, 
    enum: ['Pending Approval', 'Approved', 'Rejected'], 
    default: 'Pending Approval' 
  },
  date: { type: Date, default: Date.now },
  fuelDetails: {
    liters: { type: Number },
    pricePerLiter: { type: Number },
    gasStationName: { type: String },
    suspicious: { type: Boolean, default: false },
    fraudReason: { type: String }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Expense', ExpenseSchema);
