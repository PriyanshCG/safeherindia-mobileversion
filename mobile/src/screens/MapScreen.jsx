import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Linking, } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/client';
import { COLORS, FONTS, RADIUS, SHADOW, SPACING } from '../utils/theme';
// Safe Map screen showing user location, traffic layer, and nearby hospitals & police
export default function MapScreen() {
    const [region, setRegion] = useState(null);
    const [places, setPlaces] = useState([]);
    const [selectedPlace, setSelectedPlace] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    // Requests location permission, centers the map, and loads nearby places from backend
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
            setRegion({
                latitude,
                longitude,
                latitudeDelta: 0.035,
                longitudeDelta: 0.035,
            });
            try {
                const res = await apiClient.get(`/places/nearby?lat=${latitude}&lng=${longitude}`, { timeout: 25000 });
                setPlaces(res.data.places || []);
            }
            catch (_) {
                setPlaces([]);
            }
        }
        catch (err) {
            setError('Unable to load nearby safety places right now. Please try again.');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadMapData();
    }, []);
    // Formats distance in meters or kilometers
    const formatDistance = (meters) => {
        if (meters < 1000)
            return `${meters} m`;
        return `${(meters / 1000).toFixed(1)} km`;
    };
    // Opens Google Maps directions to the selected place
    const openDirections = (place) => {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
        Linking.openURL(url);
    };
    // Returns badge color for the approximate crowd level
    const crowdColor = (level) => {
        if (level === 'Busy')
            return '#D62839';
        if (level === 'Moderate')
            return '#D97706';
        return COLORS.success;
    };
    if (loading) {
        return (<View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary}/>
        <Text style={styles.loadingText}>Finding nearby hospitals & police stations...</Text>
      </View>);
    }
    if (error) {
        return (<View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={44} color={COLORS.sosRed}/>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadMapData}>
          <Text style={styles.retryText}>RETRY</Text>
        </TouchableOpacity>
      </View>);
    }
    return (<View style={styles.container}>
      {region ? (<MapView style={styles.map} initialRegion={region} showsUserLocation={true} showsTraffic={true}>
          {places.map((place) => (<Marker key={place.id} coordinate={{ latitude: place.lat, longitude: place.lng }} title={place.name} description={`${place.type.toUpperCase()} • ${formatDistance(place.distanceMeters)}`} pinColor={place.type === 'police' ? '#2E9E6B' : '#1E88E5'} onPress={() => setSelectedPlace(place)}/>))}
        </MapView>) : null}

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#1E88E5' }]}/>
          <Text style={styles.legendText}>Hospital</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#2E9E6B' }]}/>
          <Text style={styles.legendText}>Police</Text>
        </View>
        <Text style={styles.legendNote}>Crowd = approx.</Text>
      </View>

      {selectedPlace ? (<View style={styles.selectedCard}>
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
            <Ionicons name="navigate" size={16} color={COLORS.white}/>
            <Text style={styles.dirText}>Directions</Text>
          </TouchableOpacity>
        </View>) : null}

      <FlatList data={places} keyExtractor={(item) => item.id} contentContainerStyle={styles.listContent} ListEmptyComponent={<Text style={styles.emptyText}>No nearby hospitals or police stations found.</Text>} renderItem={({ item }) => (<TouchableOpacity style={styles.placeCard} onPress={() => setSelectedPlace(item)}>
            <View style={styles.placeLeft}>
              <Text style={styles.placeName}>{item.name}</Text>
              <Text style={styles.placeAddress} numberOfLines={1}>
                {item.address}
              </Text>
            </View>
            <View style={styles.placeRight}>
              <Text style={styles.distanceText}>{formatDistance(item.distanceMeters)}</Text>
              <Text style={[styles.crowdBadge, { color: crowdColor(item.crowdLevel) }]}>
                {item.crowdLevel}
              </Text>
            </View>
          </TouchableOpacity>)}/>
    </View>);
}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    center: {
        flex: 1,
        backgroundColor: COLORS.background,
        alignItems: 'center',
        justifyContent: 'center',
        padding: SPACING.lg,
    },
    loadingText: { marginTop: 12, color: COLORS.textMuted, fontSize: 14 },
    errorText: {
        marginTop: 12,
        color: COLORS.text,
        textAlign: 'center',
        fontSize: 14,
        marginBottom: SPACING.md,
    },
    retryBtn: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: RADIUS.button,
    },
    retryText: { color: COLORS.white, fontWeight: '700' },
    map: { height: '42%', width: '100%' },
    legendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.md,
        paddingVertical: 8,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
    dot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
    legendText: { fontSize: 12, color: COLORS.text, fontWeight: '600' },
    legendNote: { marginLeft: 'auto', fontSize: 11, color: COLORS.textMuted },
    selectedCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.blush,
        marginHorizontal: SPACING.md,
        marginTop: SPACING.sm,
        padding: SPACING.sm,
        borderRadius: RADIUS.input,
        borderWidth: 1,
        borderColor: COLORS.accent,
    },
    selectedInfo: { flex: 1, marginRight: 10 },
    selectedName: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.text },
    selectedMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
    dirBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primary,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
    },
    dirText: { color: COLORS.white, fontWeight: '700', fontSize: 12, marginLeft: 4 },
    listContent: { padding: SPACING.md },
    placeCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.input,
        padding: SPACING.md,
        marginBottom: SPACING.sm,
        ...SHADOW,
    },
    placeLeft: { flex: 1, marginRight: 8 },
    placeName: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.text },
    placeAddress: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
    placeRight: { alignItems: 'flex-end', justifyContent: 'center' },
    distanceText: { fontWeight: '700', color: COLORS.primary, fontSize: 13 },
    crowdBadge: { fontSize: 11, fontWeight: '700', marginTop: 3 },
    emptyText: { textAlign: 'center', color: COLORS.textMuted, marginTop: 20 },
});
