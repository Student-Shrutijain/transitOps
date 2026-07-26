const express = require('express');
const router = express.Router();
const Maintenance = require('../models/Maintenance');
const Vehicle = require('../models/Vehicle');
const Expense = require('../models/Expense');

// Get all maintenance records
router.get('/', async (req, res) => {
  try {
    const logs = await Maintenance.find().populate('vehicle').sort({ date: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Schedule or Log Maintenance
router.post('/', async (req, res) => {
  const { vehicleId, serviceType, cost, odometerAtService, date, notes, status } = req.body;

  try {
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    const maintenance = new Maintenance({
      vehicle: vehicleId,
      serviceType,
      cost: Number(cost),
      odometerAtService: Number(odometerAtService || vehicle.odometer),
      date: date ? new Date(date) : Date.now(),
      notes,
      status: status || 'Completed'
    });

    const savedLog = await maintenance.save();

    // If completed, update vehicle odometer parameters and return status to Active
    if (savedLog.status === 'Completed') {
      vehicle.status = 'Active';
      // Reset maintenance due interval to +10,000 km from the odometer at service
      vehicle.nextMaintenanceOdometer = Number(savedLog.odometerAtService) + 10000;
      await vehicle.save();

      // Automatically log an APPROVED expense under category 'Maintenance'
      const maintExpense = new Expense({
        category: 'Maintenance',
        vehicle: vehicleId,
        amount: Number(cost),
        description: `Maintenance: ${serviceType}. Notes: ${notes || 'None'}`,
        status: 'Approved', // Auto-approved because it's a scheduled maintenance event
        date: savedLog.date
      });
      await maintExpense.save();
    } else {
      // If Pending, set vehicle status to 'In Maintenance' or 'Out of Service'
      vehicle.status = 'In Maintenance';
      await vehicle.save();
    }

    const populated = await Maintenance.findById(savedLog._id).populate('vehicle');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Complete a pending maintenance task
router.post('/:id/complete', async (req, res) => {
  try {
    const log = await Maintenance.findById(req.params.id);
    if (!log) return res.status(404).json({ message: 'Maintenance record not found' });
    if (log.status === 'Completed') {
      return res.status(400).json({ message: 'Maintenance is already completed' });
    }

    const vehicle = await Vehicle.findById(log.vehicle);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    log.status = 'Completed';
    log.date = Date.now();
    log.odometerAtService = vehicle.odometer; // Set odometer to current odometer
    await log.save();

    // Restore vehicle status and update limit
    vehicle.status = 'Active';
    vehicle.nextMaintenanceOdometer = Number(vehicle.odometer) + 10000;
    await vehicle.save();

    // Log the completed expense
    const maintExpense = new Expense({
      category: 'Maintenance',
      vehicle: log.vehicle,
      amount: log.cost,
      description: `Completed Maintenance: ${log.serviceType}. Notes: ${log.notes || 'None'}`,
      status: 'Approved',
      date: log.date
    });
    await maintExpense.save();

    const populated = await Maintenance.findById(log._id).populate('vehicle');
    res.json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete maintenance record
router.delete('/:id', async (req, res) => {
  try {
    const log = await Maintenance.findById(req.params.id);
    if (!log) return res.status(404).json({ message: 'Maintenance record not found' });

    // If it was pending, restore vehicle status to Active
    if (log.status === 'Pending') {
      await Vehicle.findByIdAndUpdate(log.vehicle, { status: 'Active' });
    }

    await Maintenance.findByIdAndDelete(req.params.id);
    res.json({ message: 'Maintenance record deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
