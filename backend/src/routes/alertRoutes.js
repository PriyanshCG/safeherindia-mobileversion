const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const { createAlert, getAlerts } = require('../controllers/alertController');

const router = express.Router();

// Validation rules for saving an SOS alert
const alertValidation = [
  body('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  body('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
];

router.use(protect);

router.post('/', alertValidation, createAlert);
router.get('/', getAlerts);

module.exports = router;
