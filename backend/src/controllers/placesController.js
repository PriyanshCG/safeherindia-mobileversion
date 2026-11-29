const { validationResult } = require('express-validator');
const { fetchNearbySafetyPlaces } = require('../services/placesService');

// Returns nearby hospitals and police stations around the given lat/lng
const getNearbyPlaces = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);

    const places = await fetchNearbySafetyPlaces(lat, lng);
    return res.json({ places });
  } catch (error) {
    if (error.response) {
      return res.status(502).json({
        message: 'Unable to fetch nearby safety places right now. Please try again.',
      });
    }
    next(error);
  }
};

module.exports = { getNearbyPlaces };
