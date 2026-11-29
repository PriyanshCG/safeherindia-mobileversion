// SOS Countdown screen — 5-second countdown on red background
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Alert } from 'react-native';
import client from '../api/client';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
// Red countdown timer before SOS fires
export default function SOSCountdownScreen({ navigation }) {
    const [count, setCount] = useState(5);
    const progress = useRef(new Animated.Value(0)).current;
    const cancelled = useRef(false);
    useEffect(() => {
        // Animate progress circle
        Animated.timing(progress, { toValue: 1, duration: 5000, useNativeDriver: false }).start();
        const interval = setInterval(() => {
            setCount((c) => {
                if (c <= 1) {
                    clearInterval(interval);
                    if (!cancelled.current)
                        fireSOS();
                    return 0;
                }
                return c - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, []);
    // Fire the SOS: get location, create alert, send SMS, then open SOS Sent screen
    const fireSOS = async () => {
        try {
            let coords = { latitude: 28.6139, longitude: 77.209 };
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
                coords = loc.coords;
            }
            const res = await client.post('/alerts', { lat: coords.latitude, lng: coords.longitude });
            try {
                const gRes = await client.get('/guardians');
                const phones = (gRes.data.guardians || []).map((g) => `+91${g.phone}`);
                if (phones.length === 0) {
                    Alert.alert('No Guardians Added', 'SOS location was logged, but you have no guardians to receive the SMS. Please add an emergency contact.', [
                        { text: 'Add Guardian', onPress: () => navigation.replace('MainTabs', { screen: 'Guardians' }) },
                    ]);
                    return;
                }
                if (await SMS.isAvailableAsync()) {
                    const link = `https://maps.google.com/?q=${coords.latitude},${coords.longitude}`;
                    await SMS.sendSMSAsync(phones, `EMERGENCY SOS! I need help immediately. My live location: ${link}`);
                }
            }
            catch (_) { }
            navigation.replace('SOSSent', { alertId: res.data.alert?._id });
        }
        catch (_) {
            navigation.replace('SOSSent', {});
        }
    };
    const cancel = () => {
        cancelled.current = true;
        navigation.goBack();
    };
    // Map count → stroke offset for circle progress
    const strokeDash = 326.7;
    const offset = progress.interpolate({ inputRange: [0, 1], outputRange: [strokeDash, 0] });
    return (<View style={styles.container}>
      {/* Alert pill */}
      <View style={styles.alertPill}>
        <View style={styles.pingDot}/>
        <Text style={styles.alertText}>EMERGENCY ALERT</Text>
      </View>

      {/* Countdown circle */}
      <View style={styles.circleWrap}>
        {/* SVG-like circle using border */}
        <View style={styles.circleOuter}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      </View>

      <View style={styles.textWrap}>
        <Text style={styles.heading}>Sending SOS alert to your guardians</Text>
        <Text style={styles.sub}>Your location will be shared</Text>
      </View>

      {/* Cancel button */}
      <TouchableOpacity style={styles.cancelBtn} onPress={cancel}>
        <Text style={styles.cancelText}>CANCEL</Text>
      </TouchableOpacity>
    </View>);
}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#D62839', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 48, paddingHorizontal: 20 },
    alertPill: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(146,0,28,0.8)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
    pingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
    alertText: { fontSize: 12, color: '#fff', textTransform: 'uppercase', letterSpacing: 1.2 },
    circleWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    circleOuter: { width: 208, height: 208, borderRadius: 104, borderWidth: 8, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
    countText: { fontSize: 84, fontWeight: '700', color: '#fff', lineHeight: 90 },
    textWrap: { alignItems: 'center', gap: 8, marginBottom: 24 },
    heading: { fontSize: 20, fontWeight: '600', color: '#fff', textAlign: 'center', maxWidth: 280, lineHeight: 26 },
    sub: { fontSize: 14, color: '#fff' },
    cancelBtn: { width: '100%', height: 52, borderRadius: 14, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
    cancelText: { fontSize: 14, fontWeight: '600', color: '#fff', letterSpacing: 0.6, textTransform: 'uppercase' },
});
