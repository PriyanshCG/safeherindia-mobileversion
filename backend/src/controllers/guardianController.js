const { validationResult } = require('express-validator');
const { Guardian } = require('../models/Guardian');

// Returns all guardians belonging to the logged-in user
const getGuardians = async (req, res, next) => {
  try {
    const guardians = await Guardian.find({ user: req.user._id }).sort({
      isPrimary: -1,
      createdAt: 1,
    });
    return res.json({ guardians });
  } catch (error) {
    next(error);
  }
};

// Adds a new guardian for the logged-in user (max 5 allowed)
const addGuardian = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const existingCount = await Guardian.countDocuments({ user: req.user._id });
    if (existingCount >= 5) {
      return res.status(400).json({ message: 'Maximum 5 guardians allowed' });
    }

    const { name, phone, relationship, isPrimary } = req.body;
    const normalizedPhone = String(phone).replace(/\D/g, '').slice(-10);

    const duplicate = await Guardian.findOne({
      user: req.user._id,
      phone: normalizedPhone,
    });
    if (duplicate) {
      return res.status(400).json({ message: 'This contact is already added to your network' });
    }

    const shouldBePrimary = Boolean(isPrimary) || existingCount === 0;

    if (shouldBePrimary) {
      await Guardian.updateMany({ user: req.user._id }, { isPrimary: false });
    }

    const guardian = await Guardian.create({
      user: req.user._id,
      name: name.trim(),
      phone: normalizedPhone,
      relationship,
      isPrimary: shouldBePrimary,
    });

    return res.status(201).json({ guardian });
  } catch (error) {
    next(error);
  }
};

// Deletes a guardian only if it belongs to the logged-in user
const deleteGuardian = async (req, res, next) => {
  try {
    const guardian = await Guardian.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!guardian) {
      return res.status(404).json({ message: 'Guardian not found' });
    }

    const wasPrimary = guardian.isPrimary;
    await guardian.deleteOne();

    if (wasPrimary) {
      const nextGuardian = await Guardian.findOne({ user: req.user._id }).sort({ createdAt: 1 });
      if (nextGuardian) {
        nextGuardian.isPrimary = true;
        await nextGuardian.save();
      }
    }

    return res.json({ message: 'Guardian removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getGuardians, addGuardian, deleteGuardian };
