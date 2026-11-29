const axios = require('axios');

// Calculates straight-line distance in meters between two GPS coordinates
const getDistanceMeters = (lat1, lng1, lat2, lng2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
};

// Approximates a crowd level ("Busy" / "Moderate" / "Quiet") for a place.
// NOTE: OpenStreetMap/Nominatim does NOT provide real-time live crowd data.
// This is an approximation based on how many other safety places are clustered
// within 300 meters and the place's map importance score.
const estimateCrowdLevel = (nearbyCount300m, importance = 0) => {
  if (nearbyCount300m >= 2 || importance >= 0.45) {
    return 'Busy';
  }
  if (nearbyCount300m >= 1 || importance >= 0.25) {
    return 'Moderate';
  }
  return 'Quiet';
};

// Queries free OpenStreetMap Nominatim API for a specific place type near lat/lng
const searchNominatim = async (lat, lng, queryType) => {
  // ~3km bounding box (approx 0.03 degrees)
  const delta = 0.03;
  const viewbox = `${lng - delta},${lat + delta},${lng + delta},${lat - delta}`;

  const response = await axios.get('https://nominatim.openstreetmap.org/search', {
    params: {
      q: queryType,
      format: 'json',
      bounded: 1,
      viewbox,
      limit: 12,
      addressdetails: 1,
    },
    headers: {
      'User-Agent': 'SafeHerIndiaApp/1.0',
    },
    timeout: 10000,
  });

  return (response.data || []).map((item) => {
    const pLat = Number(item.lat);
    const pLng = Number(item.lon);
    const shortName = item.name || item.display_name.split(',')[0];
    return {
      id: `${queryType}-${item.place_id}`,
      name: shortName,
      address: item.display_name || 'Address unavailable',
      lat: pLat,
      lng: pLng,
      type: queryType,
      importance: Number(item.importance) || 0,
      distanceMeters: getDistanceMeters(lat, lng, pLat, pLng),
    };
  });
};

// Small delay helper so we respect Nominatim's 1-request-per-second limit
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Fetches nearby hospitals and police stations using free OpenStreetMap Nominatim
const fetchNearbySafetyPlaces = async (lat, lng) => {
  const hospitals = await searchNominatim(lat, lng, 'hospital');
  await wait(1100);
  const police = await searchNominatim(lat, lng, 'police');

  const combined = [...hospitals, ...police].filter((p) => p.distanceMeters <= 4000);

  // Add approximate crowd level based on nearby cluster density within 300 m
  const withCrowd = combined.map((place) => {
    const nearbyCount300m = combined.filter(
      (other) =>
        other.id !== place.id &&
        getDistanceMeters(place.lat, place.lng, other.lat, other.lng) <= 300
    ).length;

    return {
      id: place.id,
      name: place.name,
      address: place.address,
      lat: place.lat,
      lng: place.lng,
      type: place.type,
      distanceMeters: place.distanceMeters,
      crowdLevel: estimateCrowdLevel(nearbyCount300m, place.importance),
    };
  });

  // Sort closest first
  withCrowd.sort((a, b) => a.distanceMeters - b.distanceMeters);
  return withCrowd.slice(0, 20);
};

module.exports = { fetchNearbySafetyPlaces };
