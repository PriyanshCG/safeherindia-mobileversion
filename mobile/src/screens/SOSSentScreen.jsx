// SOS Sent screen — rich dark header + emergency call options + "I Am Safe" button
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking, } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import SafeHerLogo from '../components/SafeHerLogo';
const C = {
    primary: '#8B4668', primaryDark: '#713051', secondary: '#C94A7D',
    darkPlum: '#2D1B2E', sosRed: '#D62839', sosRedDark: '#92001C',
    success: '#2E9E6B', successTint: '#C0FFD7', successText: '#006C44',
    surface: '#FFFFFF', outline: '#D6C1C8', textMuted: '#6A5A60',
    text: '#2D1B2E', background: '#FAF5F8', softBlush: '#FFF1F3',
    primaryTint: '#FFECF1', outlineSubtle: '#EDDFE1',
};
// SOS Sent screen - shown after alert is dispatched
export default function SOSSentScreen({ navigation, route }) {
    const { user } = useAuth();
    const alertId = route.params?.alertId;
    const [location, setLocation] = useState('Getting your location...');
    useEffect(() => {
        // Optionally fetch location label
        setLocation('Live GPS active');
    }, []);
    // Dial emergency number
    const dial = (num) => Linking.openURL(`tel:${num}`);
    // End SOS and go home
    const endSOS = () => {
        navigation.replace('MainTabs');
    };
    return (<View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Rich dark header */}
      <LinearGradient colors={[C.darkPlum, C.primaryDark, C.primary]} style={styles.header}>
        <View style={styles.headerInner}>
          <View style={styles.logoRow}>
            <SafeHerLogo size={32} showBackground/>
            <Text style={styles.brandName}>SafeHer India</Text>
          </View>
          <View style={styles.sentBadge}>
            <Ionicons name="checkmark-circle" size={16} color={C.success}/>
            <Text style={styles.sentText}>SOS Sent</Text>
          </View>
        </View>
        <Text style={styles.headerTitle}>Help is on the way</Text>
        <Text style={styles.headerSub}>Live GPS & audio alert sent to your guardians and nearby responders</Text>
      </LinearGradient>

      <ScrollView style={{ flex: 1, marginTop: -24 }} contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 100 }}>
        {/* Location card */}
        <View style={styles.card}>
          <View style={styles.mapPlaceholder}>
            <Ionicons name="location" size={28} color={C.sosRed}/>
            <Text style={styles.mapLabel}>{location}</Text>
          </View>
          <View style={styles.locationRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.locationTitle}>Your current location</Text>
              <Text style={styles.locationSub}>Sharing with guardians</Text>
            </View>
            <View style={styles.sharingBadge}>
              <Text style={styles.sharingText}>Sharing</Text>
            </View>
          </View>
        </View>

        {/* Call options */}
        <View style={{ gap: 8 }}>
          <View style={styles.callHeader}>
            <Text style={styles.callTitle}>Call Now (India)</Text>
            <Text style={styles.callSub}>One-tap direct dial</Text>
          </View>
          <View style={styles.callGrid}>
            {/* Police 112 */}
            <TouchableOpacity style={styles.emergencyCard} onPress={() => dial('112')}>
              <View style={[styles.callIcon, { backgroundColor: C.sosRed }]}>
                <Ionicons name="shield-outline" size={20} color="#fff"/>
              </View>
              <View>
                <Text style={styles.callNumber}>Police · 112</Text>
                <Text style={[styles.callSub2, { color: C.sosRedDark }]}>Emergency</Text>
              </View>
            </TouchableOpacity>

            {/* Women 1091 */}
            <TouchableOpacity style={styles.womenCard} onPress={() => dial('1091')}>
              <View style={[styles.callIcon, { backgroundColor: C.primary }]}>
                <Ionicons name="person-outline" size={20} color="#fff"/>
              </View>
              <View>
                <Text style={styles.callNumber}>Women · 1091</Text>
                <Text style={[styles.callSub2, { color: C.primary }]}>Police support</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Women Helpline 181 strip */}
          <TouchableOpacity style={styles.helplineStrip} onPress={() => dial('181')}>
            <View style={styles.helplineLeft}>
              <View style={[styles.helplineIcon, { backgroundColor: C.softBlush }]}>
                <Ionicons name="headset-outline" size={18} color={C.primary}/>
              </View>
              <View>
                <Text style={styles.helplineTitle}>Women Helpline</Text>
                <Text style={styles.helplineSub}>All-India 24/7 toll-free · 181</Text>
              </View>
            </View>
            <View style={styles.callPill}><Text style={styles.callPillText}>Call 181</Text></View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* End SOS button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.endBtn} onPress={endSOS}>
          <Text style={styles.endBtnText}>I AM SAFE — END SOS</Text>
        </TouchableOpacity>
      </View>
    </View>);
}
const styles = StyleSheet.create({
    header: { paddingHorizontal: 20, paddingTop: 52, paddingBottom: 48, gap: 12 },
    headerInner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    logoCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
    dotCircle: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFD9E2' },
    brandName: { fontSize: 14, fontWeight: '600', color: '#fff' },
    sentBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
    sentText: { fontSize: 12, fontWeight: '600', color: C.successText },
    headerTitle: { fontSize: 28, fontWeight: '700', color: '#fff', letterSpacing: -0.25 },
    headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.9)', lineHeight: 21 },
    card: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: C.outlineSubtle, padding: 12, gap: 12, shadowColor: '#2D1B2E', shadowOpacity: 0.08, shadowRadius: 24, elevation: 4 },
    mapPlaceholder: { height: 180, borderRadius: 12, backgroundColor: C.background, borderWidth: 1, borderColor: C.outlineSubtle, alignItems: 'center', justifyContent: 'center', gap: 8 },
    mapLabel: { fontSize: 12, color: C.textMuted },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    locationTitle: { fontSize: 14, fontWeight: '600', color: C.text },
    locationSub: { fontSize: 12, color: C.textMuted },
    sharingBadge: { backgroundColor: C.successTint, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
    sharingText: { fontSize: 12, fontWeight: '500', color: C.successText },
    callHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    callTitle: { fontSize: 14, fontWeight: '600', color: C.text },
    callSub: { fontSize: 12, color: C.textMuted },
    callGrid: { flexDirection: 'row', gap: 12 },
    emergencyCard: { flex: 1, backgroundColor: 'rgba(214,40,57,0.1)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(214,40,57,0.3)', padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
    womenCard: { flex: 1, backgroundColor: C.softBlush, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(201,74,125,0.3)', padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
    callIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    callNumber: { fontSize: 14, fontWeight: '600', color: C.text },
    callSub2: { fontSize: 12 },
    helplineStrip: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: C.outlineSubtle, paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    helplineLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    helplineIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    helplineTitle: { fontSize: 14, fontWeight: '600', color: C.text },
    helplineSub: { fontSize: 12, color: C.textMuted },
    callPill: { backgroundColor: C.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
    callPillText: { fontSize: 12, fontWeight: '600', color: '#fff' },
    footer: { paddingHorizontal: 20, paddingBottom: 32, paddingTop: 12, backgroundColor: C.background },
    endBtn: { height: 52, borderRadius: 14, borderWidth: 1, borderColor: C.primary, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
    endBtnText: { fontSize: 14, fontWeight: '600', color: C.primary, letterSpacing: 0.6, textTransform: 'uppercase' },
});
