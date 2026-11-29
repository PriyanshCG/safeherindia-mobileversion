const mongoose = require('mongoose');

const RELATIONSHIPS = [
  'Mother',
  'Father',
  'Sister',
  'Brother',
  'Spouse',
  'Friend',
  'Relative',
  'Other',
];

// Schema for storing emergency contacts (guardians) belonging to a user
const guardianSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  relationship: {
    type: String,
    enum: RELATIONSHIPS,
    required: true,
  },
  isPrimary: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = {
  Guardian: mongoose.model('Guardian', guardianSchema),
  RELATIONSHIPS,
};
