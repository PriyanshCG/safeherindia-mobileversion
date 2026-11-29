const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const { protect } = require('../middleware/auth');
const {
  register,
  login,
  getMe,
  updateProfile,
  completeOnboarding,
} = require('../controllers/authController');

const router = express.Router();

// Strict rate limiter for login and register (10 requests per 15 minutes)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many attempts. Please wait 15 minutes and try again.' },
});

// Validation rules for user registration
const registerValidation = [
  body('name').trim().notEmpty().withMessage('Full name is required'),
  body('email').trim().isEmail().withMessage('Please enter a valid email'),
  body('phone')
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Phone must be a valid 10-digit Indian mobile number'),
  body('password')
    .custom((value) => {
      if (typeof value !== 'string' || !value) {
        throw new Error('Password is required');
      }
      const has8 = value.length >= 8;
      const hasUpperLower = /[A-Z]/.test(value) && /[a-z]/.test(value);
      const hasNumber = /\d/.test(value);
      const hasSpecial = /[^A-Za-z0-9]/.test(value);
      const strength = [has8, hasUpperLower, hasNumber, hasSpecial].filter(Boolean).length;
      if (strength <= 1) {
        throw new Error('Password is too weak. Please choose a medium, good, or strong password.');
      }
      return true;
    }),
];

// Validation rules for login
const loginValidation = [
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Validation rules for optional profile updates
const profileValidation = [
  body('birthday')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Birthday must be 30 characters or fewer'),
  body('profilePic')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 })
    .custom((val) => {
      if (val && !/^(file:\/\/|content:\/\/|https:\/\/)/i.test(val)) {
        throw new Error('Invalid profile picture URI');
      }
      return true;
    }),
];

router.post('/register', authLimiter, registerValidation, register);
router.post('/login', authLimiter, loginValidation, login);
router.get('/me', protect, getMe);
router.put('/profile', protect, profileValidation, updateProfile);
router.put('/onboarding-complete', protect, completeOnboarding);

module.exports = router;
