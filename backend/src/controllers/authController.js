const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const { Guardian } = require('../models/Guardian');
const Alert = require('../models/Alert');

// Generates a signed JWT token valid for 7 days
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Formats user data safely without exposing passwordHash
const formatUser = (user, counts = {}) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    onboardingDone: user.onboardingDone,
    birthday: user.birthday || '',
    profilePic: user.profilePic || '',
    createdAt: user.createdAt,
    ...(counts.guardianCount !== undefined ? { guardianCount: counts.guardianCount } : {}),
    ...(counts.alertCount !== undefined ? { alertCount: counts.alertCount } : {}),
  };
};

// Registers a new user after validating inputs and hashing the password
const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { name, email, phone, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      passwordHash,
    });

    const token = generateToken(user._id);
    return res.status(201).json({ token, user: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

// Logs in a user, enforcing the 5-attempt / 15-minute account lock
const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.lockUntil && user.lockUntil > Date.now()) {
      return res.status(423).json({
        message: 'Account temporarily locked after 5 failed attempts. Please try again in 15 minutes.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      await user.save();
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    const token = generateToken(user._id);
    return res.json({ token, user: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

// Returns the currently logged-in user's profile with real counts
const getMe = async (req, res, next) => {
  try {
    const [guardianCount, alertCount] = await Promise.all([
      Guardian.countDocuments({ user: req.user._id }),
      Alert.countDocuments({ user: req.user._id }),
    ]);
    return res.json({ user: formatUser(req.user, { guardianCount, alertCount }) });
  } catch (error) {
    next(error);
  }
};

// Updates optional profile fields (birthday, profilePic)
const updateProfile = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    const { birthday, profilePic } = req.body;
    if (typeof birthday === 'string') req.user.birthday = birthday.trim();
    if (typeof profilePic === 'string') req.user.profilePic = profilePic;
    await req.user.save();
    const [guardianCount, alertCount] = await Promise.all([
      Guardian.countDocuments({ user: req.user._id }),
      Alert.countDocuments({ user: req.user._id }),
    ]);
    return res.json({ user: formatUser(req.user, { guardianCount, alertCount }) });
  } catch (error) {
    next(error);
  }
};

// Marks Step 2 onboarding as completed for the logged-in user
const completeOnboarding = async (req, res, next) => {
  try {
    req.user.onboardingDone = true;
    await req.user.save();
    return res.json({ message: 'Onboarding completed', user: formatUser(req.user) });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updateProfile, completeOnboarding };
