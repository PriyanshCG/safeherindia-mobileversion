const express = require('express');
const { query } = require('express-validator');
const { protect } = require('../middleware/auth');
const { getNearbyPlaces } = require('../controllers/placesController');

const router = express.Router();

// Validation rules for nearby places query parameters
const placesValidation = [
  query('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  query('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
];

router.get('/nearby', protect, placesValidation, getNearbyPlaces);

module.exports = router;
