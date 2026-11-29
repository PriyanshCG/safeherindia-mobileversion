const express = require('express');
const { body, param } = require('express-validator');
const { protect } = require('../middleware/auth');
const { RELATIONSHIPS } = require('../models/Guardian');
const {
  getGuardians,
  addGuardian,
  deleteGuardian,
} = require('../controllers/guardianController');

const router = express.Router();

// Validation rules for creating a guardian
const guardianValidation = [
  body('name').trim().notEmpty().withMessage('Guardian name is required'),
  body('phone')
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Phone must be a valid 10-digit Indian mobile number'),
  body('relationship')
    .isIn(RELATIONSHIPS)
    .withMessage('Please select a valid relationship'),
];

router.use(protect);

router.get('/', getGuardians);
router.post('/', guardianValidation, addGuardian);
router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid guardian ID')],
  deleteGuardian
);

module.exports = router;
