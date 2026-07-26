const express = require('express');
const router = express.Router();
const Trip = require('../models/Trip');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');

// Get all trips
router.get('/', async (req, res) => {
  try {
    const trips = await Trip.find()
      .populate('vehicle')
      .populate('driver')
      .sort({ createdAt: -1 });
    res.json(trips);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Dispatch/Create Trip
router.post('/', async (req, res) => {
  const { vehicleId, driverId, startLocation, destination, distance, durationHours, cargoType, cargoWeight, status } = req.body;
  const tripStatus = status || 'Draft';

  try {
    let vehicle = null;
    let driver = null;

    if (vehicleId) {
      vehicle = await Vehicle.findById(vehicleId);
    }
    if (driverId) {
      driver = await Driver.findById(driverId);
    }

    if (tripStatus === 'Dispatched') {
      if (!vehicle) return res.status(400).json({ message: 'Vehicle is required to dispatch a trip.' });
      if (!driver) return res.status(400).json({ message: 'Driver is required to dispatch a trip.' });

      // 2. Validate Driver License Expiry
      const today = new Date();
      if (new Date(driver.licenseExpiryDate) < today) {
        return res.status(400).json({ 
          message: `Compliance Denied: Driver ${driver.name}'s license expired on ${new Date(driver.licenseExpiryDate).toLocaleDateString()}.` 
        });
      }

      // 3. Validate Driver Duty Hours (Limit is 10 hours)
      const currentDuty = driver.dutyHoursToday || 0;
      const estDuration = Number(durationHours);
      if (currentDuty + estDuration > 10) {
        return res.status(400).json({ 
          message: `Safety Violation: Driver ${driver.name} has completed ${currentDuty} hours today. Dispatching on this ${estDuration}-hour trip will violate the 10-hour daily limit.` 
        });
      }

      // 4. Validate Driver Status
      if (driver.status === 'On Duty') {
        return res.status(400).json({ message: `Conflict: Driver ${driver.name} is currently On Duty on another trip.` });
      }

      // 5. Validate Vehicle status
      if (vehicle.status !== 'Active' && vehicle.status !== 'Available') {
        return res.status(400).json({ message: `Maintenance Check: Vehicle is currently '${vehicle.status}' and cannot be dispatched.` });
      }

      // 6. Validate Vehicle maintenance compliance
      if (vehicle.odometer >= vehicle.nextMaintenanceOdometer) {
        return res.status(400).json({ 
          message: `Safety Hazard: Vehicle ${vehicle.plateNumber} is overdue for maintenance (Odometer: ${vehicle.odometer} km, Maintenance due: ${vehicle.nextMaintenanceOdometer} km).` 
        });
      }
    }

    const trip = new Trip({
      vehicle: vehicleId || undefined,
      driver: driverId || undefined,
      startLocation,
      destination,
      distance: Number(distance),
      durationHours: Number(durationHours),
      cargoType,
      cargoWeight: Number(cargoWeight || 0),
      status: tripStatus,
      startTime: tripStatus === 'Dispatched' ? Date.now() : undefined
    });

    // Update statuses to busy/on duty if dispatched
    if (tripStatus === 'Dispatched') {
      if (vehicle) vehicle.status = 'Active';
      if (driver) driver.status = 'On Duty';
      if (vehicle) await vehicle.save();
      if (driver) await driver.save();
    }
    
    const newTrip = await trip.save();
    const populated = await Trip.findById(newTrip._id).populate('vehicle').populate('driver');
    
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update Trip (including status updates for vehicle/driver)
router.put('/:id', async (req, res) => {
  const { vehicleId, driverId, startLocation, destination, distance, durationHours, cargoType, cargoWeight, status } = req.body;

  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found.' });

    const oldStatus = trip.status;
    const oldDriverId = trip.driver ? trip.driver.toString() : null;
    const oldVehicleId = trip.vehicle ? trip.vehicle.toString() : null;

    let vehicle = null;
    let driver = null;

    if (vehicleId) {
      vehicle = await Vehicle.findById(vehicleId);
      if (!vehicle) return res.status(404).json({ message: 'Vehicle not found.' });
    }
    if (driverId) {
      driver = await Driver.findById(driverId);
      if (!driver) return res.status(404).json({ message: 'Driver not found.' });
    }

    // Validate if status is changing to Dispatched
    if (status === 'Dispatched' && oldStatus !== 'Dispatched') {
      if (!vehicle) return res.status(400).json({ message: 'Vehicle is required to dispatch the trip.' });
      if (!driver) return res.status(400).json({ message: 'Driver is required to dispatch the trip.' });

      const today = new Date();
      if (new Date(driver.licenseExpiryDate) < today) {
        return res.status(400).json({ 
          message: `Compliance Denied: Driver ${driver.name}'s license expired on ${new Date(driver.licenseExpiryDate).toLocaleDateString()}.` 
        });
      }

      const currentDuty = driver.dutyHoursToday || 0;
      const estDuration = Number(durationHours || trip.durationHours);
      if (currentDuty + estDuration > 10) {
        return res.status(400).json({ 
          message: `Safety Violation: Driver ${driver.name} has completed ${currentDuty} hours today. Dispatching on this ${estDuration}-hour trip will violate the 10-hour daily limit.` 
        });
      }

      if (vehicle.odometer >= vehicle.nextMaintenanceOdometer) {
        return res.status(400).json({ 
          message: `Safety Hazard: Vehicle ${vehicle.plateNumber} is overdue for maintenance (Odometer: ${vehicle.odometer} km, Maintenance due: ${vehicle.nextMaintenanceOdometer} km).` 
        });
      }
    }

    // Apply updates
    if (startLocation !== undefined) trip.startLocation = startLocation;
    if (destination !== undefined) trip.destination = destination;
    if (distance !== undefined) trip.distance = Number(distance);
    if (durationHours !== undefined) trip.durationHours = Number(durationHours);
    if (cargoType !== undefined) trip.cargoType = cargoType;
    if (cargoWeight !== undefined) trip.cargoWeight = Number(cargoWeight);
    
    trip.vehicle = vehicleId || undefined;
    trip.driver = driverId || undefined;

    // Handle status transitions
    if (status && status !== oldStatus) {
      trip.status = status;
      if (status === 'Dispatched') {
        trip.startTime = Date.now();
        if (vehicle) {
          vehicle.status = 'Active';
          await vehicle.save();
        }
        if (driver) {
          driver.status = 'On Duty';
          await driver.save();
        }
      } else if (status === 'Completed') {
        trip.endTime = Date.now();
        if (vehicle) {
          vehicle.odometer += trip.distance;
          vehicle.status = 'Available';
          await vehicle.save();
        }
        if (driver) {
          driver.dutyHoursToday += trip.durationHours;
          driver.status = 'Available';
          await driver.save();
        }
      } else if (status === 'Cancelled') {
        if (vehicle) {
          vehicle.status = 'Available';
          await vehicle.save();
        }
        if (driver) {
          driver.status = 'Available';
          await driver.save();
        }
      }
    } else {
      // If status didn't change but driver/vehicle did under Dispatched status, update their individual statuses
      if (trip.status === 'Dispatched') {
        if (driverId && driverId !== oldDriverId) {
          if (driver) {
            driver.status = 'On Duty';
            await driver.save();
          }
          if (oldDriverId) {
            await Driver.findByIdAndUpdate(oldDriverId, { status: 'Available' });
          }
        }
        if (vehicleId && vehicleId !== oldVehicleId) {
          if (vehicle) {
            vehicle.status = 'Active';
            await vehicle.save();
          }
          if (oldVehicleId) {
            await Vehicle.findByIdAndUpdate(oldVehicleId, { status: 'Available' });
          }
        }
      }
    }

    const updatedTrip = await trip.save();
    const populated = await Trip.findById(updatedTrip._id).populate('vehicle').populate('driver');
    res.json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Complete Trip
router.post('/:id/complete', async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found.' });
    if (trip.status === 'Completed') {
      return res.status(400).json({ message: 'Trip is already completed.' });
    }

    const vehicle = await Vehicle.findById(trip.vehicle);
    const driver = await Driver.findById(trip.driver);

    trip.status = 'Completed';
    trip.endTime = Date.now();

    // Accept actual distance driven; fall back to planned distance
    const actualDist = req.body.actualDistance !== undefined
      ? Number(req.body.actualDistance)
      : trip.distance;
    trip.actualDistance = actualDist;

    if (vehicle) {
      vehicle.odometer += actualDist;
      vehicle.status = 'Available';
      await vehicle.save();
    }

    if (driver) {
      driver.dutyHoursToday += trip.durationHours;
      driver.status = 'Available';
      await driver.save();
    }

    await trip.save();
    const populated = await Trip.findById(trip._id).populate('vehicle').populate('driver');
    res.json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Cancel/Delete Trip
router.delete('/:id', async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found.' });

    // Release driver and vehicle if trip was ongoing/dispatched
    if (trip.status === 'Dispatched') {
      if (trip.driver) {
        await Driver.findByIdAndUpdate(trip.driver, { status: 'Available' });
      }
      if (trip.vehicle) {
        await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'Available' });
      }
    }

    await Trip.findByIdAndDelete(req.params.id);
    res.json({ message: 'Trip deleted/cancelled' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
