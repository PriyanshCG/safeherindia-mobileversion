import React, { useState, useContext, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import * as Linking from 'expo-linking';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { AuthContext } from '../context/AuthContext';
import apiClient from '../api/client';
import SafeHerLogo from '../components/SafeHerLogo';
import { COLORS, FONTS, RADIUS, SHADOW, SPACING } from '../utils/theme';
// Home screen styled after the Stitch "05. Home (Redesigned)" design
export default function HomeScreen({ navigation }) {
    const { user } = useContext(AuthContext);
    const [guardians, setGuardians] = useState([]);
    const [countdown, setCountdown] = useState(null);
    const [sending, setSending] = useState(false);
    const timerRef = useRef(null);
    // Loads guardians whenever the Home tab comes into focus
    const fetchGuardians = async () => {
        try {
            const res = await apiClient.get('/guardians');
            setGuardians(res.data.guardians || []);
        }
        catch (error) {
            // Keep previous list if offline
        }
    };
    useFocusEffect(useCallback(() => {
        fetchGuardians();
        return () => {
            if (timerRef.current)
                clearInterval(timerRef.current);
        };
    }, []));
    // Executes the actual SOS: gets GPS, saves alert to backend, and opens SMS composer
    const executeSOS = async () => {
        setSending(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Location Needed', 'SafeHer India needs your GPS location to include a Google Maps link in your SOS alert.');
                setSending(false);
                return;
            }
            const loc = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });
            const { latitude, longitude } = loc.coords;
            await apiClient.post('/alerts', { lat: latitude, lng: longitude });
            const latestRes = await apiClient.get('/guardians');
            const contactList = latestRes.data.guardians || [];
            if (contactList.length === 0) {
                Alert.alert('SOS Saved', 'Your SOS coordinates were saved to Alert History, but you have no guardians yet. Add one in the Guardians tab.');
                setSending(false);
                return;
            }
            const isAvailable = await SMS.isAvailableAsync();
            const phones = contactList.map((g) => `+91${g.phone}`);
            const mapsLink = `https://maps.google.com/?q=${latitude},${longitude}`;
            const message = `EMERGENCY SOS from ${user?.name || 'SafeHer User'}! I need help immediately. My live location: ${mapsLink}`;
            if (isAvailable) {
                await SMS.sendSMSAsync(phones, message);
            }
            else {
                Alert.alert('SOS Saved', `SMS is unavailable on this device. Location: ${mapsLink}`);
            }
        }
        catch (error) {
            Alert.alert('SOS Error', 'Could not complete SOS. Please call 112 directly if in danger.');
        }
        finally {
            setSending(false);
        }
    };
    // Starts the 5-second cancelable SOS countdown
    const startSOSCountdown = () => {
        if (countdown !== null || sending)
            return;
        let remaining = 5;
        setCountdown(remaining);
        timerRef.current = setInterval(() => {
            remaining -= 1;
            if (remaining <= 0) {
                if (timerRef.current)
                    clearInterval(timerRef.current);
                timerRef.current = null;
                setCountdown(null);
                executeSOS();
            }
            else {
                setCountdown(remaining);
            }
        }, 1000);
    };
    // Cancels the active 5-second SOS countdown
    const cancelSOS = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        setCountdown(null);
    };
    return (<ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LinearGradient colors={[COLORS.primaryDark, COLORS.primary, COLORS.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
        <View style={styles.topBar}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <SafeHerLogo size={28} showBackground/>
            <Text style={styles.brand}>SafeHer India</Text>
          </View>
          <View style={styles.safePill}>
            <View style={styles.safeDot}/>
            <Text style={styles.safeText}>You are safe</Text>
          </View>
        </View>
        <Text style={styles.greeting}>Hello, {user?.name || 'Friend'}</Text>
        <View style={styles.activeRow}>
          <Ionicons name="shield-checkmark" size={14} color="#FFD9E2"/>
          <Text style={styles.headerSub}>24/7 Protection Active</Text>
        </View>
      </LinearGradient>

      {guardians.length === 0 ? (<TouchableOpacity style={styles.banner} onPress={() => navigation.navigate('Guardians')}>
          <Ionicons name="warning" size={22} color={COLORS.warningText}/>
          <Text style={styles.bannerText}>Add an emergency contact</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.warningText}/>
        </TouchableOpacity>) : null}

      <View style={styles.sosCard}>
        {countdown !== null ? (<View style={styles.countdownWrap}>
            <View style={styles.countdownCircle}>
              <Text style={styles.countdownNumber}>{countdown}</Text>
              <Text style={styles.countdownLabel}>Sending SOS...</Text>
            </View>
            <TouchableOpacity style={styles.cancelBtn} onPress={cancelSOS}>
              <Text style={styles.cancelText}>CANCEL SOS</Text>
            </TouchableOpacity>
          </View>) : (<View style={styles.sosOuterRing}>
            <TouchableOpacity style={styles.sosButton} onPress={() => {
                if (guardians.length === 0) {
                    Alert.alert('No Guardians Added', 'Please add at least one emergency contact so SOS can send your live location, or dial 112 directly.', [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Call 112', onPress: () => Linking.openURL('tel:112') },
                        { text: 'Add Guardian', onPress: () => navigation.navigate('Guardians') },
                    ]);
                    return;
                }
                navigation.navigate('SOSCountdown');
            }} disabled={sending} activeOpacity={0.85}>
              {sending ? (<ActivityIndicator size="large" color={COLORS.white}/>) : (<>
                  <Text style={styles.sosBtnText}>SOS</Text>
                  <Text style={styles.sosBtnSub}>TAP FOR HELP</Text>
                </>)}
            </TouchableOpacity>
          </View>)}

        <Text style={styles.sosCaption}>
          {guardians.length === 0
              ? 'Add at least 1 guardian to send SOS live location alerts'
              : `Alerts your ${guardians.length} guardian(s) with a 5s cancel countdown`}
        </Text>
      </View>

      <TouchableOpacity style={styles.circleCard} onPress={() => navigation.navigate('Guardians')}>
        <View style={styles.circleLeft}>
          <Text style={styles.circleTitle}>Guardian Circle</Text>
          <Text style={styles.circleSub}>
            {guardians.length} active · Live GPS ready
          </Text>
        </View>
        <View style={styles.addChip}>
          <Ionicons name="person-add" size={14} color={COLORS.primary}/>
          <Text style={styles.addChipText}>Manage</Text>
        </View>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Quick Safety Tools</Text>
      <View style={styles.quickRow}>
        <TouchableOpacity style={styles.quickCard} onPress={() => navigation.navigate('Map')}>
          <View style={styles.quickIcon}>
            <Ionicons name="location" size={22} color={COLORS.primary}/>
          </View>
          <Text style={styles.quickTitle}>Safe Map</Text>
          <Text style={styles.quickSub}>Nearby help</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickCard} onPress={() => navigation.navigate('FakeCall')}>
          <View style={styles.quickIcon}>
            <Ionicons name="call" size={22} color={COLORS.accent}/>
          </View>
          <Text style={styles.quickTitle}>Fake Call</Text>
          <Text style={styles.quickSub}>Quick exit</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickCard} onPress={() => navigation.navigate('Helplines')}>
          <View style={styles.quickIcon}>
            <Ionicons name="medkit" size={22} color={COLORS.sosRed}/>
          </View>
          <Text style={styles.quickTitle}>Helplines</Text>
          <Text style={styles.quickSub}>112 & 1091</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>);
}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    content: { paddingBottom: 30 },
    header: {
        paddingTop: 48,
        paddingBottom: 24,
        paddingHorizontal: SPACING.lg,
        borderBottomLeftRadius: 26,
        borderBottomRightRadius: 26,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    brand: { color: '#FFD9E2', fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
    safePill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.18)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    safeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#5EEAD4', marginRight: 6 },
    safeText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
    greeting: { fontSize: 24, fontFamily: FONTS.bold, color: COLORS.white },
    activeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    headerSub: { fontSize: 12, color: '#FFE6EE', marginLeft: 6 },
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.warningBg,
        marginHorizontal: SPACING.md,
        marginTop: SPACING.md,
        padding: SPACING.md,
        borderRadius: RADIUS.input,
        borderWidth: 1,
        borderColor: '#F3D098',
    },
    bannerText: { flex: 1, marginLeft: 10, fontWeight: '700', color: COLORS.warningText, fontSize: 14 },
    sosCard: {
        backgroundColor: COLORS.white,
        margin: SPACING.md,
        borderRadius: RADIUS.card,
        paddingVertical: SPACING.lg,
        paddingHorizontal: SPACING.md,
        alignItems: 'center',
        ...SHADOW,
    },
    sosOuterRing: {
        width: 186,
        height: 186,
        borderRadius: 93,
        backgroundColor: '#FFD9E2',
        alignItems: 'center',
        justifyContent: 'center',
    },
    sosButton: {
        width: 158,
        height: 158,
        borderRadius: 79,
        backgroundColor: COLORS.sosRed,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOW,
    },
    sosBtnText: { fontSize: 34, fontFamily: FONTS.bold, color: COLORS.white },
    sosBtnSub: { fontSize: 11, color: '#FFE5E8', fontWeight: '700', letterSpacing: 1, marginTop: 2 },
    sosCaption: { fontSize: 12, color: COLORS.textMuted, marginTop: SPACING.md, textAlign: 'center' },
    countdownWrap: { alignItems: 'center' },
    countdownCircle: {
        width: 158,
        height: 158,
        borderRadius: 79,
        backgroundColor: COLORS.blush,
        borderWidth: 4,
        borderColor: COLORS.sosRed,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.md,
    },
    countdownNumber: { fontSize: 44, fontFamily: FONTS.bold, color: COLORS.sosRed },
    countdownLabel: { fontSize: 12, color: COLORS.text, fontWeight: '600' },
    cancelBtn: {
        backgroundColor: COLORS.text,
        paddingHorizontal: 28,
        paddingVertical: 12,
        borderRadius: RADIUS.button,
    },
    cancelText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
    circleCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        marginHorizontal: SPACING.md,
        marginBottom: SPACING.md,
        padding: SPACING.md,
        borderRadius: RADIUS.card,
        ...SHADOW,
    },
    circleLeft: { flex: 1 },
    circleTitle: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.text },
    circleSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
    addChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.blushChip,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 12,
    },
    addChipText: { marginLeft: 5, fontSize: 12, fontWeight: '700', color: COLORS.primary },
    sectionTitle: {
        fontFamily: FONTS.bold,
        fontSize: 15,
        color: COLORS.text,
        marginHorizontal: SPACING.md,
        marginBottom: SPACING.sm,
    },
    quickRow: { flexDirection: 'row', marginHorizontal: SPACING.md, gap: 10 },
    quickCard: {
        flex: 1,
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.card,
        padding: SPACING.sm,
        paddingVertical: SPACING.md,
        alignItems: 'center',
        ...SHADOW,
    },
    quickIcon: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: COLORS.blushChip,
        alignItems: 'center',
        justifyContent: 'center',
    },
    quickTitle: { marginTop: 8, fontFamily: FONTS.bold, fontSize: 13, color: COLORS.text },
    quickSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
});
