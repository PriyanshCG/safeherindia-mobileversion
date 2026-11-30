// Safe Map screen — interactive OpenStreetMap/Leaflet WebView (no Google Maps API key needed) + nearby hospitals & police
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/client';
import { COLORS, FONTS, RADIUS, SHADOW, SPACING } from '../utils/theme';

export default function MapScreen() {
  const webViewRef = useRef(null);
  const [region, setRegion] = useState(null);
  const [places, setPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Request location permission, get GPS, and load nearby hospitals & police from backend
  const loadMapData = async () => {
    setLoading(true);
    setError('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission is needed to find nearby hospitals and police stations.');
        setLoading(false);
        return;
      }
      let loc = await Location.getLastKnownPositionAsync({ maxAge: 120000 });
      if (!loc) {
        loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      }
      const { latitude, longitude } = loc.coords;
      setRegion({ latitude, longitude });

      try {
        const res = await apiClient.get(
          `/places/nearby?lat=${latitude}&lng=${longitude}`,
          { timeout: 25000 }
        );
        setPlaces(res.data.places || []);
      } catch (_) {
        setPlaces([]);
      }
    } catch (err) {
      setError('Unable to get your GPS location. Please enable Location and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMapData();
  }, []);

  const formatDistance = (meters) => {
    if (meters < 1000) return `${meters} m`;
    return `${(meters / 1000).toFixed(1)} km`;
  };

  const openDirections = (place) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
    Linking.openURL(url);
  };

  // Selects a place and centers + opens its marker popup on the Leaflet map
  const handleSelectPlace = (place) => {
    setSelectedPlace(place);
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript(
        `window.focusPlace && window.focusPlace(${JSON.stringify(place.id)}); true;`
      );
    }
  };

  const crowdColor = (level) => {
    if (level === 'Busy') return '#D62839';
    if (level === 'Moderate') return '#D97706';
    return COLORS.success;
  };

  // Interactive Leaflet map HTML with user location + hospital/police markers
  const mapHtml = useMemo(() => {
    if (!region) return '';
    const markersJson = JSON.stringify(
      places.map((p) => ({
        id: p.id,
        name: p.name,
        lat: p.lat,
        lng: p.lng,
        type: p.type,
        dist: formatDistance(p.distanceMeters),
      }))
    );
    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #FAF5F8; }
    .user-dot { width: 16px; height: 16px; border-radius: 50%; background: #C94A7D; border: 3px solid #fff; box-shadow: 0 0 0 6px rgba(201,74,125,0.28); }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: true }).setView([${region.latitude}, ${region.longitude}], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(map);

    var userIcon = L.divIcon({ className: '', html: '<div class="user-dot"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });
    L.marker([${region.latitude}, ${region.longitude}], { icon: userIcon }).addTo(map).bindPopup('<b>You are here</b>');

    var places = ${markersJson};
    window.markersById = {};
    places.forEach(function(p) {
      var color = p.type === 'police' ? '#2E9E6B' : '#1E88E5';
      var marker = L.circleMarker([p.lat, p.lng], {
        radius: 9,
        fillColor: color,
        color: '#ffffff',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.95
      }).addTo(map);
      marker.bindPopup('<b>' + p.name + '</b><br/>' + (p.type === 'police' ? 'Police Station' : 'Hospital') + ' • ' + p.dist);
      marker.on('click', function() {
        window.ReactNativeWebView && window.ReactNativeWebView.postMessage(p.id);
      });
      window.markersById[p.id] = marker;
    });
    window.focusPlace = function(id) {
      var m = window.markersById[id];
      if (m) {
        map.flyTo(m.getLatLng(), 16, { duration: 0.5 });
        m.openPopup();
      }
    };
  </script>
</body>
</html>`;
  }, [region, places]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Finding nearby hospitals & police stations...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={44} color={COLORS.sosRed} />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadMapData}>
          <Text style={styles.retryText}>RETRY</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {region ? (
        <View style={styles.map}>
          <WebView
            ref={webViewRef}
            originWhitelist={['*']}
            source={{ html: mapHtml }}
            style={{ flex: 1 }}
            onMessage={(e) => {
              const found = places.find((p) => p.id === e.nativeEvent.data);
              if (found) setSelectedPlace(found);
            }}
          />
        </View>
      ) : null}

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#1E88E5' }]} />
          <Text style={styles.legendText}>Hospital</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#2E9E6B' }]} />
          <Text style={styles.legendText}>Police</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#C94A7D' }]} />
          <Text style={styles.legendText}>You</Text>
        </View>
        <TouchableOpacity onPress={loadMapData} style={styles.refreshChip}>
          <Ionicons name="refresh" size={14} color={COLORS.primary} />
          <Text style={styles.refreshText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {selectedPlace ? (
        <View style={styles.selectedCard}>
          <View style={styles.selectedInfo}>
            <Text style={styles.selectedName} numberOfLines={1}>
              {selectedPlace.name}
            </Text>
            <Text style={styles.selectedMeta}>
              {selectedPlace.type === 'police' ? 'Police Station' : 'Hospital'} •{' '}
              {formatDistance(selectedPlace.distanceMeters)} •{' '}
              <Text style={{ color: crowdColor(selectedPlace.crowdLevel), fontWeight: '700' }}>
                {selectedPlace.crowdLevel}
              </Text>
            </Text>
          </View>
          <TouchableOpacity style={styles.dirBtn} onPress={() => openDirections(selectedPlace)}>
            <Ionicons name="navigate" size={16} color={COLORS.white} />
            <Text style={styles.dirText}>Directions</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <FlatList
        data={places}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No nearby hospitals or police stations found.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.placeCard,
              selectedPlace?.id === item.id && { borderColor: COLORS.primary, borderWidth: 1.5, backgroundColor: COLORS.blush },
            ]}
            onPress={() => handleSelectPlace(item)}
          >
            <View style={styles.placeLeft}>
              <Text style={styles.placeName}>{item.name}</Text>
              <Text style={styles.placeAddress} numberOfLines={1}>
                {item.address}
              </Text>
            </View>
            <View style={styles.placeRight}>
              <Text style={styles.placeDist}>{formatDistance(item.distanceMeters)}</Text>
              <Text style={[styles.crowdBadge, { color: crowdColor(item.crowdLevel) }]}>
                {item.crowdLevel}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.lg, backgroundColor: COLORS.background },
  loadingText: { marginTop: 12, color: COLORS.textMuted, fontSize: 14 },
  errorText: { textAlign: 'center', color: COLORS.text, marginTop: 10, fontSize: 15 },
  retryBtn: { marginTop: 16, backgroundColor: COLORS.primary, paddingHorizontal: 22, paddingVertical: 11, borderRadius: RADIUS.button },
  retryText: { color: COLORS.white, fontWeight: '700' },
  map: { width: '100%', height: 260, backgroundColor: COLORS.surfaceLow },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 14 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendText: { fontSize: 12, color: COLORS.text, fontWeight: '600' },
  refreshChip: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.blush,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  refreshText: { fontSize: 11, color: COLORS.primary, fontWeight: '700' },
  selectedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blush,
    margin: SPACING.md,
    marginBottom: 4,
    padding: SPACING.md,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: '#FFD9E2',
  },
  selectedInfo: { flex: 1, marginRight: 10 },
  selectedName: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.text },
  selectedMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
  dirBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  dirText: { color: COLORS.white, fontWeight: '700', fontSize: 12, marginLeft: 5 },
  listContent: { padding: SPACING.md },
  emptyText: { textAlign: 'center', color: COLORS.textMuted, marginTop: 20 },
  placeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: RADIUS.input,
    marginBottom: 8,
    ...SHADOW,
  },
  placeLeft: { flex: 1, marginRight: 10 },
  placeName: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.text },
  placeAddress: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  placeRight: { alignItems: 'flex-end' },
  placeDist: { fontWeight: '700', fontSize: 13, color: COLORS.primary },
  crowdBadge: { fontSize: 11, fontWeight: '700', marginTop: 2 },
});
