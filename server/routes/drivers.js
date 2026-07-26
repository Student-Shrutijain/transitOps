const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');

// Get all drivers
router.get('/', async (req, res) => {
  try {
    const drivers = await Driver.find().sort({ createdAt: -1 });
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create driver
router.post('/', async (req, res) => {
  const { name, licenseNumber, licenseExpiryDate, dutyHoursToday, status, contactNumber, vehicleCategory } = req.body;

  try {
    const existing = await Driver.findOne({ licenseNumber });
    if (existing) {
      return res.status(400).json({ message: 'A driver with this license number already exists.' });
    }

    const driver = new Driver({
      name,
      licenseNumber,
      licenseExpiryDate: new Date(licenseExpiryDate),
      dutyHoursToday: dutyHoursToday || 0,
      status,
      contactNumber: contactNumber || '',
      vehicleCategory: vehicleCategory || ''
    });

    const newDriver = await driver.save();
    res.status(201).json(newDriver);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update driver
router.put('/:id', async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) return res.status(404).json({ message: 'Driver not found' });

    const fields = ['name', 'licenseNumber', 'dutyHoursToday', 'status', 'contactNumber', 'vehicleCategory'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        driver[field] = req.body[field];
      }
    });

    if (req.body.licenseExpiryDate) {
      driver.licenseExpiryDate = new Date(req.body.licenseExpiryDate);
    }

    const updated = await driver.save();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Reset all driver duty hours (simulating start of a new day)
router.post('/reset-duty-hours', async (req, res) => {
  try {
    await Driver.updateMany({}, { dutyHoursToday: 0 });
    res.json({ message: 'All driver duty hours have been reset successfully for the new shift.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete driver
router.delete('/:id', async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) return res.status(404).json({ message: 'Driver not found' });

    await Driver.findByIdAndDelete(req.params.id);
    res.json({ message: 'Driver deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
