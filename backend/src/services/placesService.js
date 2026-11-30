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

// Approximates a crowd level ("Busy" / "Moderate" / "Quiet") from nearby cluster density
const estimateCrowdLevel = (nearbyCount300m, importance = 0) => {
  if (nearbyCount300m >= 2 || importance >= 0.45) return 'Busy';
  if (nearbyCount300m >= 1 || importance >= 0.25) return 'Moderate';
  return 'Quiet';
};

// Fast search via Photon (OpenStreetMap-based, no strict cloud IP rate limit)
const searchPhoton = async (lat, lng, queryType) => {
  const res = await axios.get('https://photon.komoot.io/api/', {
    params: { q: queryType, lat, lon: lng, limit: 12 },
    timeout: 6000,
  });
  return (res.data?.features || [])
    .map((f) => {
      const [pLng, pLat] = f.geometry?.coordinates || [];
      const props = f.properties || {};
      if (!pLat || !pLng) return null;
      const addr = [props.street, props.district || props.suburb, props.city]
        .filter(Boolean)
        .join(', ');
      return {
        id: `${queryType}-${props.osm_id || `${pLat}-${pLng}`}`,
        name: props.name || (queryType === 'police' ? 'Police Station' : 'Hospital'),
        address: addr || props.country || 'Nearby area',
        lat: Number(pLat),
        lng: Number(pLng),
        type: queryType,
        importance: props.name ? 0.35 : 0.15,
        distanceMeters: getDistanceMeters(lat, lng, Number(pLat), Number(pLng)),
      };
    })
    .filter(Boolean);
};

// Fallback search via OpenStreetMap Nominatim
const searchNominatim = async (lat, lng, queryType) => {
  const delta = 0.04;
  const viewbox = `${lng - delta},${lat + delta},${lng + delta},${lat - delta}`;
  const res = await axios.get('https://nominatim.openstreetmap.org/search', {
    params: { q: queryType, format: 'json', bounded: 1, viewbox, limit: 10 },
    headers: { 'User-Agent': 'SafeHerIndiaApp/1.0' },
    timeout: 6000,
  });
  return (res.data || []).map((item) => {
    const pLat = Number(item.lat);
    const pLng = Number(item.lon);
    return {
      id: `${queryType}-${item.place_id}`,
      name: item.name || item.display_name.split(',')[0],
      address: item.display_name || 'Nearby area',
      lat: pLat,
      lng: pLng,
      type: queryType,
      importance: Number(item.importance) || 0,
      distanceMeters: getDistanceMeters(lat, lng, pLat, pLng),
    };
  });
};

// Fetches nearby hospitals and police stations (Photon primary, Nominatim fallback)
const fetchNearbySafetyPlaces = async (lat, lng) => {
  let combined = [];
  try {
    const [hospitals, police] = await Promise.all([
      searchPhoton(lat, lng, 'hospital'),
      searchPhoton(lat, lng, 'police'),
    ]);
    combined = [...hospitals, ...police];
  } catch (_) {
    try {
      const hospitals = await searchNominatim(lat, lng, 'hospital');
      const police = await searchNominatim(lat, lng, 'police');
      combined = [...hospitals, ...police];
    } catch (_) {
      combined = [];
    }
  }

  combined = combined.filter((p) => p.distanceMeters <= 10000);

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

  withCrowd.sort((a, b) => a.distanceMeters - b.distanceMeters);
  return withCrowd.slice(0, 20);
};

module.exports = { fetchNearbySafetyPlaces };
