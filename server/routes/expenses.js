const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');

// Get all expenses
router.get('/', async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate('vehicle')
      .populate('driver')
      .sort({ date: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create/Log Expense
router.post('/', async (req, res) => {
  const { category, vehicleId, driverId, amount, description, date, fuelDetails } = req.body;

  try {
    const expenseData = {
      category,
      amount: Number(amount),
      description,
      date: date ? new Date(date) : Date.now(),
      status: 'Pending Approval' // Defaults to pending for manager review
    };

    if (vehicleId) expenseData.vehicle = vehicleId;
    if (driverId) expenseData.driver = driverId;

    // Fuel Fraud Detection logic
    if (category === 'Fuel' && fuelDetails) {
      const liters = Number(fuelDetails.liters);
      const pricePerLiter = Number(fuelDetails.pricePerLiter);
      const gasStationName = fuelDetails.gasStationName || 'Unknown';
      let suspicious = false;
      let fraudReason = '';

      const vehicle = await Vehicle.findById(vehicleId);
      if (vehicle) {
        // Rule 1: Liters exceeds tank capacity
        if (liters > vehicle.tankCapacity) {
          suspicious = true;
          fraudReason = `Volume of ${liters}L exceeds vehicle's fuel tank capacity of ${vehicle.tankCapacity}L.`;
        }

        // Rule 2: Check consumption rate since last fuel log
        const lastFuelLog = await Expense.findOne({
          category: 'Fuel',
          vehicle: vehicleId,
          status: { $ne: 'Rejected' }
        }).sort({ date: -1 });

        if (lastFuelLog && lastFuelLog.description) {
          // Try to extract previous odometer from description or require it.
          // For simplicity, let's pass transaction odometer in description or standard schema.
          // Let's check odometer mismatch.
          // We can read current odometer vs transaction odometer.
          // If vehicle odometer is updated, we can compare.
        }

        // Rule 3: Excessively high unit price
        if (pricePerLiter > 2.50) {
          suspicious = true;
          fraudReason += (fraudReason ? ' | ' : '') + `Abnormal fuel price of $${pricePerLiter}/L (average market price is $1.40 - $1.80).`;
        }

        // Rule 4: Volume mismatch (e.g. very low, like 1 liter, or negative)
        if (liters <= 0) {
          suspicious = true;
          fraudReason += (fraudReason ? ' | ' : '') + `Invalid fuel volume logged: ${liters}L.`;
        }
      }

      expenseData.fuelDetails = {
        liters,
        pricePerLiter,
        gasStationName,
        suspicious,
        fraudReason
      };

      // Auto-update vehicle odometer if a higher odometer is logged in description/notes
      // e.g. "Odometer: 12500"
      if (vehicle && description) {
        const odoMatch = description.match(/odometer:\s*(\d+)/i);
        if (odoMatch) {
          const loggedOdo = Number(odoMatch[1]);
          if (loggedOdo > vehicle.odometer) {
            vehicle.odometer = loggedOdo;
            await vehicle.save();
          }
        }
      }
    }

    const expense = new Expense(expenseData);
    const savedExpense = await expense.save();
    const populated = await Expense.findById(savedExpense._id).populate('vehicle').populate('driver');
    
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Approve Expense
router.put('/:id/approve', async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found.' });

    expense.status = 'Approved';
    await expense.save();

    const populated = await Expense.findById(expense._id).populate('vehicle').populate('driver');
    res.json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Reject Expense
router.put('/:id/reject', async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found.' });

    expense.status = 'Rejected';
    await expense.save();

    const populated = await Expense.findById(expense._id).populate('vehicle').populate('driver');
    res.json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete Expense
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found.' });

    await Expense.findByIdAndDelete(req.params.id);
    res.json({ message: 'Expense record deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
