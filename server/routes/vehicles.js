const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');

// Get all vehicles
router.get('/', async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create vehicle
router.post('/', async (req, res) => {
  const { plateNumber, model, fuelType, tankCapacity, odometer, nextMaintenanceOdometer, status } = req.body;

  try {
    const existing = await Vehicle.findOne({ plateNumber: plateNumber.toUpperCase() });
    if (existing) {
      return res.status(400).json({ message: 'A vehicle with this license plate already exists.' });
    }

    const vehicle = new Vehicle({
      plateNumber,
      model,
      fuelType,
      tankCapacity,
      odometer,
      nextMaintenanceOdometer: nextMaintenanceOdometer || (Number(odometer) + 10000),
      status
    });

    const newVehicle = await vehicle.save();
    res.status(201).json(newVehicle);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update vehicle
router.put('/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    const fields = ['model', 'fuelType', 'tankCapacity', 'odometer', 'nextMaintenanceOdometer', 'status'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        vehicle[field] = req.body[field];
      }
    });

    if (req.body.plateNumber) {
      vehicle.plateNumber = req.body.plateNumber.toUpperCase();
    }

    const updated = await vehicle.save();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete vehicle
router.delete('/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    await Vehicle.findByIdAndDelete(req.params.id);
    res.json({ message: 'Vehicle deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
