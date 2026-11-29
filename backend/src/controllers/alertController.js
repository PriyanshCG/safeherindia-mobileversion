const { validationResult } = require('express-validator');
const Alert = require('../models/Alert');

// Saves a new SOS alert with GPS coordinates for the logged-in user
const createAlert = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { lat, lng } = req.body;
    const alert = await Alert.create({
      user: req.user._id,
      lat: Number(lat),
      lng: Number(lng),
    });

    return res.status(201).json({ alert });
  } catch (error) {
    next(error);
  }
};

// Returns the 50 most recent SOS alerts for the logged-in user
const getAlerts = async (req, res, next) => {
  try {
    const alerts = await Alert.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    return res.json({ alerts });
  } catch (error) {
    next(error);
  }
};

module.exports = { createAlert, getAlerts };
